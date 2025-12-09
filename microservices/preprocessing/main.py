from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from pymongo import MongoClient
from bson import ObjectId
import pandas as pd
from sklearn.preprocessing import LabelEncoder
import os
from datetime import datetime, timezone

app = FastAPI()

# Configuración Mongo
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# Modelo de entrada (Lo que envía Node.js)
class VectorizeRequest(BaseModel):
    dataset_id: str             # El ID del documento "Padre" en datasets
    target_column: Optional[str] = None # Columna a predecir (NULL si es Clustering)
    drop_columns: Optional[List[str]] = [] # Columnas a ignorar
    config_name: str            # Nombre para identificar esta configuración

@app.post("/process")
def process_dataset(req: VectorizeRequest):
    try:
        # 1. Validar ID
        if not ObjectId.is_valid(req.dataset_id):
            raise HTTPException(status_code=400, detail="ID de Mongo inválido")
            
        # 2. Buscar datos en MongoDB (Parent-Child Strategy)
        # Primero verificamos si existe la metadata
        metadata = db.datasets.find_one({"_id": ObjectId(req.dataset_id)})
        if not metadata:
             raise HTTPException(status_code=404, detail="Dataset Metadata no encontrada")

        # Buscamos todas las filas hijas
        cursor = db.raw_data.find(
            {"dataset_id": ObjectId(req.dataset_id)}, 
            {"_id": 0, "dataset_id": 0} # Proyección para limpiar
        )
        
        data = list(cursor)
        if not data:
            raise HTTPException(status_code=404, detail="No se encontraron filas de datos para este ID")
            
        df = pd.DataFrame(data)

        # 3. Limpieza de Columnas (Drop)
        if req.drop_columns:
            df = df.drop(columns=req.drop_columns, errors='ignore')

        # 4. Separar Target (y)
        y = None
        target_mapping = None
        
        # Solo procesamos target si viene definido (Modo Supervisado)
        if req.target_column and req.target_column.strip():
            if req.target_column not in df.columns:
                raise HTTPException(status_code=400, detail=f"Target '{req.target_column}' no existe en el dataset")
            
            y_raw = df[req.target_column]
            df = df.drop(columns=[req.target_column])
            
            # Codificar Target si es texto
            if y_raw.dtype == 'object':
                le = LabelEncoder()
                # Aseguramos conversión a string para evitar errores con tipos mixtos
                y = le.fit_transform(y_raw.astype(str)).tolist()
                target_mapping = {str(k): int(v) for k, v in zip(le.classes_, le.transform(le.classes_))}
            else:
                y = y_raw.fillna(0).tolist()

        # 5. Vectorización de Features (X)
        encoders_mapping = {}
        # Identificamos columnas de texto restantes
        categorical_cols = df.select_dtypes(include=['object']).columns

        for col in categorical_cols:
            df[col] = df[col].astype(str)
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col])
            
            mapping = dict(zip(le.classes_, le.transform(le.classes_)))
            encoders_mapping[col] = {str(k): int(v) for k, v in mapping.items()}

        df = df.fillna(0)

        # 6. Guardar el Resultado en MongoDB
        processed_document = {
            "source_dataset_id": ObjectId(req.dataset_id),
            "config_name": req.config_name,
            "created_at": datetime.now(timezone.utc),
            "features_data": df.values.tolist(),     # Matriz X (Pesada)
            "feature_names": df.columns.tolist(),
            "target_data": y,                        # Vector y (Pesado)
            "mappings": encoders_mapping,
            "target_mapping": target_mapping,
            "shape": df.shape,
            "type": "supervised" if y else "unsupervised" # Flag útil para saber qué tipo es
        }

        result = db.processed_data.insert_one(processed_document)

        # 7. Respuesta Optimizada (Solo Metadata, SIN DATOS PESADOS)
        return {
            "ok": True,
            "processed_id": str(result.inserted_id),
            "msg": "Preprocesamiento completado y guardado",
            "features_count": df.shape[1],
            "rows_count": df.shape[0],
            "type": processed_document["type"]
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Error preprocesamiento: {e}")
        return {"ok": False, "error": str(e)}