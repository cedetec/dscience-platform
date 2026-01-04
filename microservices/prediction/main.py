import os
import pandas as pd
import numpy as np
import time
import json
import asyncio
from datetime import datetime 
from typing import Optional # <--- 1. IMPORTAR OPTIONAL
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from pymongo import MongoClient
from bson import ObjectId

app = FastAPI()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modelo de datos recibido desde el frontend/Node
class TrainingConfig(BaseModel):
    filename: str
    targetColumn: Optional[str] = None  # La columna que queremos predecir
    algorithm: str
    testSize: float    # 0.2 para 80/20
    epochs: int = Field(..., ge=1, le=1000)
    sql_history_id: Optional[int] = None # <--- 2. NUEVO CAMPO PARA EL PEGAMENTO

# --- FUNCIÓN GENERADORA (Donde ocurre la magia del streaming) ---
async def training_generator(config: TrainingConfig):
    try:
        # 1. CARGAR DATOS DESDE MONGODB (NO DESDE CSV)
        
        # El frontend envía "data/nombre_archivo" o "nombre_archivo"
        # Limpiamos el prefijo "data/" porque en Mongo guardamos solo el nombre limpio
        clean_name = config.filename.replace("data/", "")
        
        # Buscamos en la colección de datos PROCESADOS
        doc = db.processed_data.find_one({"config_name": clean_name})
        
        if not doc:
            # Fallback: Intentar buscar por ID si el filename fuera un ID
            if ObjectId.is_valid(clean_name):
                 doc = db.processed_data.find_one({"_id": ObjectId(clean_name)})
            
            if not doc:
                raise FileNotFoundError(f"Dataset no encontrado en Mongo: {clean_name}")

        # 2. RECONSTRUIR DATAFRAME (X e y)
        
        # Recuperar Features (X)
        if "features_data" not in doc or not doc["features_data"]:
            raise ValueError("El documento en Mongo no tiene datos de entrenamiento (features_data).")
            
        X_data = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names", None))
        
        # Recuperar Target (y)
        if "target_data" not in doc or not doc["target_data"]:
             raise ValueError("El documento en Mongo no tiene datos objetivo (target_data).")
             
        y_data = pd.Series(doc["target_data"], name="target")

        # 3. DIVISIÓN DE DATOS (SPLIT)
        X_train, X_test, y_train, y_test = train_test_split(
            X_data, y_data, test_size=config.testSize, random_state=42
        )

        # 4. ENTRENAMIENTO REAL
        start_time = time.time()
        
        if config.algorithm == 'rf':
            from sklearn.ensemble import RandomForestRegressor
            # Ajusta n_estimators según necesites
            model = RandomForestRegressor(n_estimators=50, max_depth=10) 
        elif config.algorithm == 'xg':
            # Si tienes xgboost instalado
            import xgboost as xgb
            model = xgb.XGBRegressor()
        else:
            # Default: Regresión Lineal
            model = LinearRegression()

        model.fit(X_train, y_train)
        
        # 5. PREDICCIÓN Y MÉTRICAS
        y_pred = model.predict(X_test)
        
        r2 = r2_score(y_test, y_pred)
        mae = mean_absolute_error(y_test, y_pred)
        mse = mean_squared_error(y_test, y_pred)
        total_time = time.time() - start_time

        # 6. SIMULACIÓN VISUAL DE PROGRESO (UX)
        current_loss = mse if mse > 0 else 1.0
        
        for i in range(config.epochs):
            await asyncio.sleep(0.02) # Un poco más rápido para no aburrir
            
            decay = np.exp(-i / (config.epochs / 4))
            noise_val = np.random.normal(0, current_loss * 0.01)
            train_loss = (current_loss * decay) + noise_val
            val_loss = train_loss + (current_loss * 0.02)

            data = {
                "status": "training",
                "epoch": i + 1,
                "train_loss": max(0, train_loss),
                "val_loss": max(0, val_loss)
            }
            yield f"data: {json.dumps(data)}\n\n"

        # 7. ENVIAR RESULTADOS
        scatter_data = []
        for real, pred in zip(y_test.values.flatten(), y_pred.flatten()):
            scatter_data.append({
                "real": round(float(real), 2), 
                "pred": round(float(pred), 2)
            })

        final_result = {
            "status": "completed",
            "metrics": {
                "r2_score": round(r2, 3),
                "mae": round(mae, 2),
                "mse": round(mse, 2),
                "time": f"{round(total_time * 1000, 2)}ms"
            },
            "scatter_data": scatter_data[:200] 
        }
        
        # --- GUARDAR EN MONGO CON VINCULACIÓN SQL ---
        try:
            mongo_record = {
                "dataset_id": doc["_id"],
                "sql_history_ref": config.sql_history_id, # <--- 3. GUARDAMOS LA REFERENCIA
                "type": "prediction",
                "algorithm": config.algorithm,
                "config": config.dict(),
                "created_at": datetime.now(),
                "results": {
                    "metrics": final_result["metrics"],
                    # Guardamos el scatter data limitado a 1000 puntos para no saturar Mongo
                    "scatter_data": scatter_data[:1000] 
                }
            }
            
            result_db = db.analysis_results.insert_one(mongo_record)
            
            # Agregamos el ID al payload para el frontend
            final_result["result_id"] = str(result_db.inserted_id)
            print(f"Resultado Predicción guardado: {result_db.inserted_id} (Ref SQL: {config.sql_history_id})")
            
        except Exception as db_err:
            print(f"Error guardando en Mongo: {db_err}")
        # ---------------------------------------
        
        yield f"data: {json.dumps(final_result)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        error_msg = {"status": "error", "message": str(e)}
        yield f"data: {json.dumps(error_msg)}\n\n"

# Endpoint expuesto
@app.post("/api/train-stream")
async def train_model_stream(config: TrainingConfig):
    return StreamingResponse(training_generator(config), media_type="text/event-stream")