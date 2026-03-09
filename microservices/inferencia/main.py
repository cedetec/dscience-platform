import os
import io
import joblib
import pandas as pd
import numpy as np
from pymongo import MongoClient
from datetime import datetime
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.neighbors import KNeighborsClassifier
from bson import ObjectId
from fastapi import HTTPException

app = FastAPI(title="Inference Service")

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
client = MongoClient(MONGO_URI)
db = client["dscience_db"]

MODELS_DIR = Path(os.getenv("MODELS_DIR", "/app/models_storage")).resolve()
MODELS_DIR.mkdir(parents=True, exist_ok=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def save_inference_to_mongo(file_name: str, model_path: str, algorithm: str, results: list):
    try:
        safe_results = convert_numpy(results)
        
        doc = {
            "file_name": file_name,
            "model_path": model_path,
            "algorithm": algorithm,
            "total_rows": len(safe_results),
            "created_at": datetime.utcnow(),
            "details": safe_results 
        }
        res = db.inference_results.insert_one(doc)
        return str(res.inserted_id)
    except Exception as e:
        print(f"Error guardando inferencia en Mongo: {e}")
        return None


def convert_numpy(obj):
    if isinstance(obj, dict):
        return {k: convert_numpy(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [convert_numpy(i) for i in obj]
    if isinstance(obj, tuple):
        return [convert_numpy(i) for i in obj]
    if isinstance(obj, np.ndarray):
        return obj.tolist()
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating,)):
        return float(obj)
    if isinstance(obj, (np.bool_,)):
        return bool(obj)
    return obj


def resolve_model_path(x_model_path: str) -> Path:
    if not x_model_path:
        raise HTTPException(status_code=400, detail="Falta header x-model-path")

    model_path = Path(x_model_path).resolve()

    if not model_path.exists():
        raise HTTPException(status_code=404, detail="Archivo de modelo no encontrado")

    return model_path


async def read_uploaded_file(file: UploadFile) -> pd.DataFrame:
    if not file or not file.filename:
        raise HTTPException(status_code=400, detail="Archivo no válido")

    contents = await file.read()
    filename = file.filename.lower()

    try:
        if filename.endswith(".csv"):
            return pd.read_csv(io.BytesIO(contents))
        elif filename.endswith(".xlsx") or filename.endswith(".xls"):
            return pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(
                status_code=400,
                detail="Formato no soportado. Solo CSV, XLSX o XLS"
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"No se pudo leer el archivo: {str(e)}")


def apply_mappings(df: pd.DataFrame, mappings: dict) -> pd.DataFrame:
    df_processed = df.copy()

    for col, map_dict in mappings.items():
        if col in df_processed.columns:
            df_processed[col] = df_processed[col].astype(str).map(map_dict).fillna(0)

    return df_processed


def align_features(df: pd.DataFrame, feature_names: list) -> pd.DataFrame:
    df_processed = df.copy()

    for col in feature_names:
        if col not in df_processed.columns:
            df_processed[col] = 0

    return df_processed[feature_names].fillna(0)


def scale_features(X, scaler):
    if scaler is None:
        return X
    return scaler.transform(X)


def load_artifact(x_model_path: str) -> dict:
    model_path = resolve_model_path(x_model_path)

    try:
        artifact = joblib.load(model_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"No se pudo cargar el modelo: {str(e)}")

    if not isinstance(artifact, dict):
        raise HTTPException(status_code=500, detail="El artifact cargado no es un diccionario")

    return artifact


@app.get("/health")
async def health():
    return {
        "ok": True,
        "service": "inferencia",
        "models_dir": str(MODELS_DIR)
    }


# ==========================================
# 1. ENDPOINT DE CLASIFICACIÓN
# ==========================================
@app.post("/predict/classification")
async def predict_classification(
    file: UploadFile = File(...),
    x_model_path: str = Header(None)
):
    try:
        artifact = load_artifact(x_model_path)

        model = artifact.get("model")
        scaler = artifact.get("scaler")
        le = artifact.get("label_encoder")
        mappings = artifact.get("mappings", {})
        feature_names = artifact.get("feature_names_in", []) or artifact.get("feature_names", [])

        if model is None:
            raise HTTPException(status_code=500, detail="El artifact no contiene 'model'")
        if le is None:
            raise HTTPException(status_code=500, detail="El artifact no contiene 'label_encoder'")
        if not feature_names:
            raise HTTPException(status_code=500, detail="El artifact no contiene 'feature_names'")

        df_new = await read_uploaded_file(file)
        df_processed = apply_mappings(df_new, mappings)
        X_new = align_features(df_processed, feature_names)
        X_scaled = scale_features(X_new, scaler)

        preds = model.predict(X_scaled)

        probs = None
        if hasattr(model, "predict_proba"):
            try:
                probs = model.predict_proba(X_scaled)
            except Exception:
                probs = None

        preds_decoded = le.inverse_transform(preds)

        results = []
        for i, val in enumerate(preds_decoded):
            row = df_new.iloc[i].to_dict()
            row["Predicción"] = str(val)

            if probs is not None:
                row["Confianza"] = round(float(np.max(probs[i])), 4)

            results.append(row)

        mongo_id = save_inference_to_mongo(file.filename, x_model_path, "classification", results)

        return convert_numpy({
            "preview": results[:100],
            "total_rows": len(results),
            "mongo_id": mongo_id
        })

    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error en inferencia de clasificación: {str(e)}")


# ==========================================
# 2. ENDPOINT DE CLUSTERIZACIÓN
# ==========================================
@app.post("/predict/clustering")
async def predict_clustering(
    file: UploadFile = File(...),
    x_model_path: str = Header(None)
):
    try:
        artifact = load_artifact(x_model_path)

        model = artifact.get("model")
        scaler = artifact.get("scaler")
        mappings = artifact.get("mappings", {})
        cluster_names = artifact.get("cluster_names", {})
        feature_names = artifact.get("feature_names", []) or artifact.get("feature_names_in", [])
        algorithm = str(artifact.get("algorithm", "kmeans")).lower()

        if model is None:
            raise HTTPException(status_code=500, detail="El artifact no contiene 'model'")
        if not feature_names:
            raise HTTPException(status_code=500, detail="El artifact no contiene 'feature_names'")

        df_new = await read_uploaded_file(file)
        df_processed = apply_mappings(df_new, mappings)
        X_new = align_features(df_processed, feature_names)
        X_scaled = scale_features(X_new, scaler)

        if algorithm in ["kmeans", "gmm"]:
            labels = model.predict(X_scaled)

        elif algorithm == "dbscan":
            X_train = artifact.get("X_train_dbscan")
            y_train = artifact.get("y_train_dbscan")

            if X_train is None or y_train is None:
                raise HTTPException(
                    status_code=500,
                    detail="Modelo DBSCAN corrupto: faltan X_train_dbscan o y_train_dbscan"
                )

            knn = KNeighborsClassifier(n_neighbors=1)
            knn.fit(X_train, y_train)
            labels = knn.predict(X_scaled)

        else:
            raise HTTPException(
                status_code=400,
                detail=f"Algoritmo no soportado: {algorithm}"
            )

        results = []
        for i, label in enumerate(labels):
            label_str = str(label)
            friendly_name = cluster_names.get(label_str, f"Grupo {label}")
            row = df_new.iloc[i].to_dict()
            row["Predicción"] = friendly_name
            row["ID_Grupo"] = int(label) if str(label).isdigit() else str(label)
            
            results.append(row)

        mongo_id = save_inference_to_mongo(file.filename, x_model_path, "clustering", results)

        return convert_numpy({
            "preview": results[:100],
            "total_rows": len(results),
            "mongo_id": mongo_id
        })

    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error en inferencia de clustering: {str(e)}")


# ==========================================
# 3. ENDPOINT DE PREDICCIÓN
# ==========================================
@app.post("/predict/prediction")
async def predict_prediction(
    file: UploadFile = File(...),
    x_model_path: str = Header(None)
):
    try:
        artifact = load_artifact(x_model_path)

        model = artifact.get("model")
        scaler = artifact.get("scaler")
        feature_names = artifact.get("feature_names", []) or artifact.get("feature_names_in", [])
        mappings = artifact.get("mappings", {})

        if model is None:
            raise HTTPException(status_code=500, detail="El artifact no contiene 'model'")
        if not feature_names:
            raise HTTPException(status_code=500, detail="El artifact no contiene 'feature_names'")

        df_new = await read_uploaded_file(file)
        df_processed = apply_mappings(df_new, mappings)
        X_new = align_features(df_processed, feature_names)
        X_scaled = scale_features(X_new, scaler)

        preds = model.predict(X_scaled)

        results = []
        for i, val in enumerate(preds):
            row = df_new.iloc[i].to_dict()
            row["Valor_Predicho"] = round(float(val), 2)
            results.append(row)


        mongo_id = save_inference_to_mongo(file.filename, x_model_path, "prediction", results)


        return convert_numpy({
            "preview": results[:100],
            "total_rows": len(results),
            "mongo_id": mongo_id
        })

    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error en inferencia de predicción: {str(e)}")



# ==========================================
# 4. ENDPOINT PARA OBTENER DETALLE HISTÓRICO
# ==========================================
@app.get("/api/inference-detail/{mongo_id}")
async def get_inference_detail(mongo_id: str):
    try:
        if not ObjectId.is_valid(mongo_id):
            raise HTTPException(status_code=400, detail="ID de Mongo inválido")
            
        doc = db.inference_results.find_one({"_id": ObjectId(mongo_id)})
        
        if not doc:
            raise HTTPException(status_code=404, detail="Detalle no encontrado en MongoDB")
            
        # Convertir el ObjectId a string para poder enviarlo como JSON
        doc["_id"] = str(doc["_id"])
        
        return {"ok": True, "data": doc}
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error al obtener detalle: {str(e)}")