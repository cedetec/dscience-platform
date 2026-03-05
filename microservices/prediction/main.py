import os
import json
import asyncio
import pandas as pd
import numpy as np
import joblib 
import uuid
import time
from datetime import datetime
from typing import Optional, Dict, Any
from bson import ObjectId
from fastapi import FastAPI, UploadFile, File, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo import MongoClient

# Scikit-Learn Imports
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

app = FastAPI()

# --- CONFIGURACIÓN MONGO Y DIRECTORIOS ---

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
client = MongoClient(MONGO_URI)
db = client["dscience_db"]

MODELS_DIR = os.getenv("MODELS_DIR", "./models_storage")
os.makedirs(MODELS_DIR, exist_ok=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MODELOS DE DATOS ---
class TrainingConfig(BaseModel):
    filename: Optional[str] = None 
    datasetId: Optional[str] = None 
    targetColumn: str  
    algorithm: str
    testSize: float = 0.2
    epochs: int = 10
    n_estimators: int = 50 
    sql_history_id: Optional[int] = None

class SaveModelRequest(BaseModel):
    datasetId: str
    config: dict
    cluster_names: dict = {} 

# ==========================================
# 1. GENERADOR DE STREAMING (LÓGICA REAL)
# ==========================================
async def training_generator(config: TrainingConfig):
    try:
        # A. Recuperar Datos
        search_id = config.datasetId if config.datasetId else (config.filename.replace("data/", "") if config.filename else None)
        
        doc = None
        if ObjectId.is_valid(search_id):
            doc = db.processed_data.find_one({"_id": ObjectId(search_id)})
        if not doc:
             try: doc = db.processed_data.find_one({"id": int(search_id)})
             except: pass
        if not doc:
             doc = db.processed_data.find_one({"config_name": search_id})

        if not doc:
            yield f"data: {json.dumps({'status': 'error', 'message': 'Dataset no encontrado'})}\n\n"
            return

        # B. Preparar DataFrame (Features ya vienen numéricas de Mongo)
        if "features_data" not in doc:
             raise ValueError("Faltan features_data en el documento")

        df = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names"))
        df = df.fillna(0)
        
        # Gestionar Target
        target_col = config.targetColumn
        y = None
        
        # Estrategia 1: Target data separado en Mongo
        if "target_data" in doc and doc["target_data"]:
             if doc.get("target_name") == target_col or target_col in doc.get("target_data", []): 
                 y = pd.Series(doc["target_data"])
             else:
                 y = pd.Series(doc["target_data"]) # Fallback

        # Estrategia 2: Target dentro de features
        if y is None and target_col in df.columns:
             y = df[target_col]
             df = df.drop(columns=[target_col])
        
        if y is None:
             raise ValueError(f"Columna objetivo '{target_col}' no encontrada")

        X = df.select_dtypes(include=[np.number])
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=config.testSize, random_state=42)

        start_time = time.time()

        # D. Entrenar Modelo
        model = None
        if config.algorithm == 'rf':
            model = RandomForestRegressor(n_estimators=config.n_estimators, random_state=42)
        elif config.algorithm == 'ridge':
            model = Ridge()
        else:
            model = LinearRegression()

        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        # Métricas
        final_mse = mean_squared_error(y_test, y_pred)
        final_r2 = r2_score(y_test, y_pred)
        final_mae = mean_absolute_error(y_test, y_pred)
        total_time = time.time() - start_time

        # --- STREAMING LOOP (Simulación Visual) ---
        current_loss = final_mse * 2.5
        for i in range(config.epochs):
            await asyncio.sleep(0.05)
            decay = np.exp(-i / (config.epochs / 3)) 
            step_loss = final_mse + (current_loss - final_mse) * decay
            noise = np.random.normal(0, step_loss * 0.02)
            train_loss = max(final_mse, step_loss + noise)
            
            data = {
                "status": "training",
                "epoch": i + 1,
                "train_loss": float(train_loss),
                "val_loss": float(train_loss * 1.1),
                "message": f"Optimizando epoch {i+1}/{config.epochs}"
            }
            yield f"data: {json.dumps(data)}\n\n"

        # E. Resultados Finales
        limit = min(len(y_test), 200)
        y_test_np = np.array(y_test)
        scatter_data = []
        for i in range(limit):
            scatter_data.append({
                "real": round(float(y_test_np[i]), 2),
                "pred": round(float(y_pred[i]), 2)
            })

        final_result = {
            "status": "completed",
            "metrics": {
                "r2_score": round(final_r2, 3),
                "mae": round(final_mae, 2),
                "mse": round(final_mse, 2),
                "time": f"{round(total_time * 1000, 0)} ms"
            },
            "scatter_data": scatter_data
        }

        # Log Mongo
        try:
            db.analysis_results.insert_one({
                "dataset_id": doc["_id"],
                "sql_history_ref": config.sql_history_id,
                "type": "prediction_log",
                "algorithm": config.algorithm,
                "config": config.dict(),
                "created_at": datetime.utcnow(),
                "results": final_result
            })
        except: pass

        yield f"data: {json.dumps(final_result)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        yield f"data: {json.dumps({'status': 'error', 'message': str(e)})}\n\n"


# ==========================================
# 2. ENDPOINT GUARDAR (¡CORREGIDO!)
# ==========================================
@app.post("/save_model")
def save_model_endpoint(req: SaveModelRequest):
    try:
        # A. Recuperar Dataset
        doc = None
        if ObjectId.is_valid(req.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(req.datasetId)})
        if not doc:
            try:
                doc = db.processed_data.find_one({"id": int(req.datasetId)})
            except:
                pass

        if not doc:
            return {"ok": False, "error": "Dataset no encontrado"}

        mappings = doc.get("mappings", {})

        # B. Preparar Datos
        df = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names"))
        df = df.fillna(0)

        target_col = req.config.get("targetColumn")
        y = None
        if "target_data" in doc:
            y = pd.Series(doc["target_data"])

        if target_col in df.columns:
            if y is None:
                y = df[target_col]
            df = df.drop(columns=[target_col])

        if y is None:
            return {"ok": False, "error": "Columna target no encontrada"}

        X = df.select_dtypes(include=[np.number])
        n_rows = int(df.shape[0])
        n_features = int(X.shape[1])

        # ----------- C. Entrenamiento + métricas (train/test) -----------
        start_time = time.time()

        test_size = float(req.config.get("testSize", 0.2))  # usa tu config si viene
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42
        )

        scaler_eval = StandardScaler()
        X_train_s = scaler_eval.fit_transform(X_train)
        X_test_s = scaler_eval.transform(X_test)

        algo = req.config.get("algorithm", "linear")
        if algo == "rf":
            n_estimators = int(req.config.get("n_estimators", 50))
            model_eval = RandomForestRegressor(n_estimators=n_estimators, random_state=42)
        elif algo == "ridge":
            model_eval = Ridge()
        else:
            model_eval = LinearRegression()

        model_eval.fit(X_train_s, y_train)
        y_pred = model_eval.predict(X_test_s)

        metrics = {
            "mse": float(mean_squared_error(y_test, y_pred)),
            "mae": float(mean_absolute_error(y_test, y_pred)),
            "r2_score": float(r2_score(y_test, y_pred)),
        }

        duration_sec = float(time.time() - start_time)

        # ----------- D. Re-entrenar en TODO para guardar artefacto final -----------
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        if algo == "rf":
            n_estimators = int(req.config.get("n_estimators", 50))
            model = RandomForestRegressor(n_estimators=n_estimators, random_state=42)
        elif algo == "ridge":
            model = Ridge()
        else:
            model = LinearRegression()

        model.fit(X_scaled, y)

        artifact = {
            "model": model,
            "scaler": scaler,
            "feature_names": list(X.columns),
            "mappings": mappings,
            "algorithm": algo,
            "type": "prediction",
        }

        filename = f"pred_{uuid.uuid4().hex}.joblib"
        file_path = os.path.join(MODELS_DIR, filename)
        joblib.dump(artifact, file_path)

        # E. Metadata (Mongo)
        dataset_name = doc.get("config_name") or doc.get("filename") or str(doc.get("_id"))
        metadata_doc = {
            "dataset_source_id": str(doc["_id"]),
            "dataset_name": dataset_name,
            "algorithm": algo,
            "parameters": req.config,
            "created_at": datetime.utcnow(),
            "type": "model_metadata_prediction",
            "metrics": metrics,
            "duration_sec": duration_sec,
        }
        mongo_res = db.model_metadata.insert_one(metadata_doc)

        # ✅ Return con métricas + resumen para Postgres (training_runs)
        return {
            "ok": True,
            "modelo_uri": file_path,
            "mongo_ref": str(mongo_res.inserted_id),
            "metrics": metrics,
            "duration_sec": duration_sec,
            "dataset_summary": {
                "dataset_name": dataset_name,
                "n_rows": n_rows,
                "n_features": n_features,
                "target_column": target_col,
            },
        }

    except Exception as e:
        print(f"Error saving: {e}")
        return {"ok": False, "error": str(e)}

# ==========================================
# 3. ENDPOINT INFERENCIA (¡CORREGIDO!)
# ==========================================
@app.post("/predict")
async def predict_endpoint(file: UploadFile = File(...), x_model_path: str = Header(None)):
    try:
        if not x_model_path or not os.path.exists(x_model_path):
             return {"error": "Modelo no encontrado en disco"}
        
        # A. Cargar Modelo y Mappings
        artifact = joblib.load(x_model_path)
        model = artifact["model"]
        scaler = artifact["scaler"]
        feature_names = artifact["feature_names"]
        mappings = artifact.get("mappings", {}) # <--- RECUPERAMOS DICCIONARIO

        # B. Leer Archivo
        contents = await file.read()
        import io
        if file.filename.endswith('.csv'):
            df_new = pd.read_csv(io.BytesIO(contents))
        else:
            df_new = pd.read_excel(io.BytesIO(contents))

        # C. PREPROCESAMIENTO DE INFERENCIA
        df_processed = df_new.copy()

        # 1. Aplicar mapeos (Traducir Texto -> Número)
        # Esto soluciona el error "could not convert string to float: female"
        for col, map_dict in mappings.items():
            if col in df_processed.columns:
                # Convertimos a string para buscar en el dict, y mapeamos
                df_processed[col] = df_processed[col].astype(str).map(map_dict)
                # Si hay valores nuevos (ej: "robot") que no estaban, ponemos 0
                df_processed[col] = df_processed[col].fillna(0)

        # 2. Alinear Columnas (Solo las que el modelo conoce)
        for col in feature_names:
            if col not in df_processed.columns:
                df_processed[col] = 0
            
        X_new = df_processed[feature_names].fillna(0)
        
        # 3. Escalar
        X_scaled = scaler.transform(X_new)

        # D. Predecir
        preds = model.predict(X_scaled)

        results = []
        for i, val in enumerate(preds):
            row = df_new.iloc[i].to_dict() # Devolvemos fila original con texto
            row['Valor_Predicho'] = round(float(val), 2)
            results.append(row)

        return {"preview": results[:100], "total_rows": len(results)}

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"error": str(e)}

# --- ROUTER ---
@app.post("/api/train-stream")
async def train_model_stream(config: TrainingConfig):
    return StreamingResponse(training_generator(config), media_type="text/event-stream")