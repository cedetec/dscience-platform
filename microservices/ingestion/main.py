from fastapi import FastAPI, UploadFile, File, HTTPException
from pymongo import MongoClient
import pandas as pd
import io
import os
from datetime import datetime, timezone

app = FastAPI()

# Configuración Mongo
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db" # Asegúrate que coincida con tu preferencia
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

@app.post("/ingest")
async def ingest_document(file: UploadFile = File(...)):
    try:
        # 1. Leer archivo
        contents = await file.read()
        filename = file.filename
        
        # 2. Crear DataFrame
        if filename.endswith('.csv'):
            df = pd.read_csv(
                io.BytesIO(contents),
                sep=None,
                engine='python'
            )
        elif filename.endswith(('.xls', '.xlsx')):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Formato no soportado.")

        # 3. Limpieza básica
        df = df.dropna(how='all')
        
        # --- CAMBIO IMPORTANTE: ESTRATEGIA PARENT-CHILD ---

        # A. Insertar METADATA (El Padre)
        # Esto genera el ID que guardaremos en Postgres
        metadata = {
            "filename": filename,
            "uploaded_at": datetime.now(timezone.utc),
            "total_rows": len(df),
            "columns_detected": list(df.columns),
            "status": "ingested"
        }
        meta_result = db.datasets.insert_one(metadata)
        dataset_id = meta_result.inserted_id

        # B. Preparar las filas (Los Hijos)
        # Agregamos el dataset_id a cada fila para saber a quién pertenecen
        records = df.to_dict(orient='records')
        
        # Optimizacion: Insertar en bloques (chunks) para no saturar memoria RAM si son millones
        chunk_size = 5000
        for i in range(0, len(records), chunk_size):
            chunk = records[i:i + chunk_size]
            # Añadimos la referencia al padre en cada documento
            for row in chunk:
                row["dataset_id"] = dataset_id 
            
            # Insertamos el bloque en la colección de datos crudos
            db.raw_data.insert_many(chunk)

        # --------------------------------------------------

        return {
            "ok": True,
            "mongo_id": str(dataset_id), # Retornamos el ID del Padre (Metadata)
            "columns": list(df.columns),
            "rows": len(df),
            "msg": "Ingesta completada: Datos atomizados en MongoDB"
        }

    except HTTPException as he:
        raise he 
    except Exception as e:
        print(f"Error en ingesta: {str(e)}")
        return {"ok": False, "error": str(e)}