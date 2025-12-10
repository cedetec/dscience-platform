from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional
from pymongo import MongoClient
from bson import ObjectId
import pandas as pd
from sklearn.preprocessing import LabelEncoder
import os
from datetime import datetime, timezone

app = FastAPI()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

class VectorizeRequest(BaseModel):
    dataset_id: str
    target_column: Optional[str] = None
    drop_columns: Optional[List[str]] = []
    config_name: str

# --- FUNCIÓN PESADA (SE EJECUTA EN FONDO) ---
def run_vectorization_task(req: VectorizeRequest, process_id: str):
    try:
        # 1. Buscar datos (Igual que antes)
        metadata = db.datasets.find_one({"_id": ObjectId(req.dataset_id)})
        cursor = db.raw_data.find({"dataset_id": ObjectId(req.dataset_id)}, {"_id": 0, "dataset_id": 0})
        data = list(cursor)
        
        if not data:
            # Si falla, actualizamos el estado a ERROR
            db.processed_data.update_one(
                {"_id": ObjectId(process_id)},
                {"$set": {"status": "error", "error_msg": "No data found"}}
            )
            return

        df = pd.DataFrame(data)

        # 2. Limpieza (Drop)
        if req.drop_columns:
            df = df.drop(columns=req.drop_columns, errors='ignore')

        # 3. Target (Igual que antes)
        y = None
        target_mapping = None
        if req.target_column and req.target_column.strip() and req.target_column in df.columns:
            y_raw = df[req.target_column]
            df = df.drop(columns=[req.target_column])
            if y_raw.dtype == 'object':
                le = LabelEncoder()
                y = le.fit_transform(y_raw.astype(str)).tolist()
                target_mapping = {str(k): int(v) for k, v in zip(le.classes_, le.transform(le.classes_))}
            else:
                y = y_raw.fillna(0).tolist()

        # 4. Features (Igual que antes)
        encoders_mapping = {}
        categorical_cols = df.select_dtypes(include=['object']).columns
        for col in categorical_cols:
            df[col] = df[col].astype(str)
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col])
            mapping = dict(zip(le.classes_, le.transform(le.classes_)))
            encoders_mapping[col] = {str(k): int(v) for k, v in mapping.items()}

        df = df.fillna(0)

        # 5. ACTUALIZAR EL DOCUMENTO EXISTENTE
        # En lugar de insertar uno nuevo, actualizamos el que creamos como "pending"
        db.processed_data.update_one(
            {"_id": ObjectId(process_id)},
            {"$set": {
                "status": "completed",
                "finished_at": datetime.now(timezone.utc),
                "features_data": df.values.tolist(),
                "feature_names": df.columns.tolist(),
                "target_data": y,
                "mappings": encoders_mapping,
                "target_mapping": target_mapping,
                "shape": df.shape,
                "type": "supervised" if y else "unsupervised"
            }}
        )
        print(f"Proceso {process_id} completado con éxito.")

    except Exception as e:
        print(f"Error en background task: {e}")
        db.processed_data.update_one(
            {"_id": ObjectId(process_id)},
            {"$set": {"status": "error", "error_msg": str(e)}}
        )

# --- ENDPOINT (RETORNA RÁPIDO) ---
@app.post("/process")
def process_dataset_endpoint(req: VectorizeRequest, background_tasks: BackgroundTasks):
    try:
        if not ObjectId.is_valid(req.dataset_id):
            raise HTTPException(status_code=400, detail="ID inválido")

        # 1. Crear documento "Pending" INMEDIATAMENTE
        # Esto reserva el espacio y nos da un ID para devolver al usuario ya mismo.
        initial_doc = {
            "source_dataset_id": ObjectId(req.dataset_id),
            "config_name": req.config_name,
            "created_at": datetime.now(timezone.utc),
            "status": "pending", # <--- ESTADO INICIAL
        }
        result = db.processed_data.insert_one(initial_doc)
        process_id = str(result.inserted_id)

        # 2. Lanzar la tarea en segundo plano (No bloquea el return)
        background_tasks.add_task(run_vectorization_task, req, process_id)

        # 3. Responder al usuario en milisegundos
        return {
            "ok": True,
            "processed_id": process_id,
            "msg": "Procesamiento iniciado en segundo plano",
            "status": "pending"
        }

    except Exception as e:
        return {"ok": False, "error": str(e)}