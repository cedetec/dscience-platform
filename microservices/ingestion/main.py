from fastapi import FastAPI, UploadFile, File, HTTPException
from pymongo import MongoClient
import pandas as pd
import io
import os
from datetime import datetime, timezone

app = FastAPI()

# Configuración Mongo
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db" 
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

        # A. Insertar METADATA (Padre)
        metadata = {
            "filename": filename,
            "uploaded_at": datetime.now(timezone.utc),
            "total_rows": len(df),
            "columns_detected": list(df.columns),
            "status": "ingested"
        }
        meta_result = db.datasets.insert_one(metadata)
        dataset_id = meta_result.inserted_id

        # B. Filas (Hijos)
        records = df.to_dict(orient='records')
        
        chunk_size = 5000
        for i in range(0, len(records), chunk_size):
            chunk = records[i:i + chunk_size]
            # referencia al padre en cada documento
            for row in chunk:
                row["dataset_id"] = dataset_id 
            
        
            db.raw_data.insert_many(chunk)

        # --------------------------------------------------

        return {
            "ok": True,
            "mongo_id": str(dataset_id), 
            "columns": list(df.columns),
            "rows": len(df),
            "msg": "Ingesta completada: Datos atomizados en MongoDB"
        }

    except HTTPException as he:
        raise he 
    except Exception as e:
        print(f"Error en ingesta: {str(e)}")
        return {"ok": False, "error": str(e)}