import os
import json
import asyncio
import numpy as np
import pandas as pd
import joblib 
import uuid
from datetime import datetime
from typing import Optional, List, Dict, Any
from bson import ObjectId
from fastapi import FastAPI, UploadFile, File, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo import MongoClient

# Sklearn Imports
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support
from sklearn.impute import SimpleImputer

app = FastAPI()

# --- CONFIGURACIÓN ---
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
client = MongoClient(MONGO_URI)
db = client["dscience_db"]

MODELS_DIR = "/app/models_storage"
if not os.path.exists(MODELS_DIR):
    os.makedirs(MODELS_DIR)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- UTILS: SERIALIZACIÓN NUMPY ---
def convert_numpy(obj):
    if isinstance(obj, np.integer):
        return int(obj)
    elif isinstance(obj, np.floating):
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, dict):
        return {k: convert_numpy(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [convert_numpy(i) for i in obj]
    return obj

# --- MODELOS DE DATOS ---
class ClassificationConfig(BaseModel):
    datasetId: str
    algorithm: str
    testSize: float = 0.2
    sql_history_id: Optional[int] = None 

class SaveModelRequest(BaseModel):
    datasetId: str
    config: dict
    cluster_names: dict = {} 

# ==========================================
# 1. STREAMING DE ENTRENAMIENTO
# ==========================================
async def classification_stream(config: ClassificationConfig):
    try:
        # 1. BÚSQUEDA ROBUSTA
        doc = None
        if ObjectId.is_valid(config.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(config.datasetId)})
        if not doc:
            try: doc = db.processed_data.find_one({"id": int(config.datasetId)})
            except: doc = db.processed_data.find_one({"id": config.datasetId})
        if not doc:
            doc = db.processed_data.find_one({"config_name": config.datasetId})

        if not doc:
            yield f"data: {json.dumps({'status': 'error', 'message': 'Dataset no encontrado'})}\n\n"
            return

        # 2. PREPARACIÓN DE DATOS (Ya son numéricos desde Mongo)
        if "features_data" not in doc or "target_data" not in doc:
            raise ValueError("Faltan datos en el dataset.")

        X = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names", []))
        y = pd.Series(doc["target_data"])

        drop_cols = [c for c in X.columns if 'id' in c.lower() or 'código' in c.lower()]
        if drop_cols and len(X.columns) > len(drop_cols):
            X = X.drop(columns=drop_cols)

        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        le = LabelEncoder()
        y_encoded = le.fit_transform(y)
        class_names = [str(c) for c in le.classes_]

        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y_encoded, test_size=config.testSize, random_state=42
        )

        yield f"data: {json.dumps({'status': 'training', 'epoch': 0, 'accuracy': 0, 'message': 'Iniciando entrenamiento...'})}\n\n"
        await asyncio.sleep(0.5)

        # 4. CONFIGURAR MODELO
        clf = None
        if config.algorithm == 'rf':
            clf = RandomForestClassifier(n_estimators=100, random_state=42)
        elif config.algorithm == 'svc':
            clf = SVC(probability=True, kernel='linear', random_state=42)
        elif config.algorithm == 'knn':
            clf = KNeighborsClassifier(n_neighbors=5)
        else:
            clf = LogisticRegression(max_iter=1000)

        # 5. ENTRENAMIENTO
        clf.fit(X_train, y_train)
        final_acc = clf.score(X_test, y_test)

        steps = 5
        for i in range(1, steps + 1):
            await asyncio.sleep(0.1)
            progress_val = min((i / steps) * final_acc, final_acc)
            yield f"data: {json.dumps({'status': 'training', 'epoch': i, 'accuracy': round(progress_val, 2), 'message': f'Epoch {i}/{steps}'})}\n\n"

        # 6. RESULTADOS
        y_pred = clf.predict(X_test)
        precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average='weighted', zero_division=0)
        cm = confusion_matrix(y_test, y_pred)

        feat_imp = []
        try:
            feature_names = list(X.columns)
            importances = []
            if hasattr(clf, 'feature_importances_'):
                importances = clf.feature_importances_
            elif hasattr(clf, 'coef_'):
                importances = np.abs(clf.coef_[0])

            if len(importances) > 0:
                limit = min(len(importances), len(feature_names))
                feat_imp = [{"name": str(feature_names[i]), "value": round(float(importances[i]), 3)} for i in range(limit)]
                feat_imp = sorted(feat_imp, key=lambda x: x['value'], reverse=True)[:10]
        except: pass

        final_payload = {
            "status": "completed",
            "results": {
                "metrics": {
                    "accuracy": round(final_acc, 3),
                    "precision": round(precision, 3),
                    "recall": round(recall, 3),
                    "f1": round(f1, 3)
                },
                "confusion_matrix": cm.tolist(), # Convertir matriz numpy a lista
                "classes": class_names,
                "feature_importance": feat_imp
            }
        }

        # SANITIZAR JSON ANTES DE ENVIAR
        final_payload = convert_numpy(final_payload)

        try:
            mongo_record = {
                "dataset_id": doc["_id"],
                "sql_history_ref": config.sql_history_id,
                "type": "classification_log",
                "algorithm": config.algorithm,
                "config": config.dict(),
                "created_at": datetime.utcnow(),
                "results": final_payload["results"]
            }
            db.analysis_results.insert_one(mongo_record)
        except: pass
        
        yield f"data: {json.dumps(final_payload)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        yield f"data: {json.dumps({'status': 'error', 'message': str(e)})}\n\n"


# ==========================================
# 2. ENDPOINT GUARDAR MODELO (CON MAPPINGS)
# ==========================================
@app.post("/save_model")
def save_model_endpoint(req: SaveModelRequest):
    try:
        doc = None
        if ObjectId.is_valid(req.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(req.datasetId)})
        if not doc:
            try: doc = db.processed_data.find_one({"id": int(req.datasetId)})
            except: pass
        
        if not doc: return {"ok": False, "error": "Dataset no encontrado"}

        mappings = doc.get("mappings", {})

        X = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names", []))
        y = pd.Series(doc["target_data"])

        drop_cols = [c for c in X.columns if 'id' in c.lower() or 'código' in c.lower()]
        if drop_cols and len(X.columns) > len(drop_cols):
            X = X.drop(columns=drop_cols)

        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        le = LabelEncoder()
        y_encoded = le.fit_transform(y)

        algo = req.config.get("algorithm", "rf")
        clf = None
        if algo == 'rf': clf = RandomForestClassifier(n_estimators=100, random_state=42)
        elif algo == 'svc': clf = SVC(probability=True, kernel='linear', random_state=42)
        elif algo == 'knn': clf = KNeighborsClassifier(n_neighbors=5)
        else: clf = LogisticRegression(max_iter=1000)

        clf.fit(X_scaled, y_encoded)

        artifact = {
            "model": clf,
            "scaler": scaler,
            "label_encoder": le,
            "mappings": mappings,
            "feature_names_in": list(X.columns),
            "algorithm": algo,
            "type": "classification"
        }

        filename = f"clf_{uuid.uuid4().hex}.joblib"
        file_path = os.path.join(MODELS_DIR, filename)
        joblib.dump(artifact, file_path)

        metadata_doc = {
            "dataset_source_id": str(doc["_id"]),
            "algorithm": algo,
            "parameters": req.config,
            "classes": [str(c) for c in le.classes_],
            "created_at": datetime.utcnow(),
            "type": "model_metadata_classification"
        }
        mongo_res = db.model_metadata.insert_one(metadata_doc)

        return { "ok": True, "modelo_uri": file_path, "mongo_ref": str(mongo_res.inserted_id) }

    except Exception as e:
        print(f"Error saving: {e}")
        return {"ok": False, "error": str(e)}


# ==========================================
# 3. ENDPOINT INFERENCIA (SANITIZADO)
# ==========================================
@app.post("/predict")
async def predict_endpoint(
    file: UploadFile = File(...),
    x_model_path: str = Header(None)
):
    try:
        if not x_model_path or not os.path.exists(x_model_path):
             return {"error": "Archivo de modelo no encontrado"}

        artifact = joblib.load(x_model_path)
        model = artifact["model"]
        scaler = artifact["scaler"]
        le = artifact["label_encoder"]
        mappings = artifact.get("mappings", {})
        feature_names = artifact.get("feature_names_in", [])

        contents = await file.read()
        import io
        if file.filename.endswith('.csv'):
            df_new = pd.read_csv(io.BytesIO(contents))
        else:
            df_new = pd.read_excel(io.BytesIO(contents))

        df_processed = df_new.copy()

        # Aplicar Mappings
        for col, map_dict in mappings.items():
            if col in df_processed.columns:
                df_processed[col] = df_processed[col].astype(str).map(map_dict).fillna(0)

        # Alinear
        for col in feature_names:
            if col not in df_processed.columns:
                df_processed[col] = 0
            
        X_new = df_processed[feature_names].fillna(0)
        X_scaled = scaler.transform(X_new)

        preds = model.predict(X_scaled)
        
        probs = None
        if hasattr(model, "predict_proba"):
            try: probs = model.predict_proba(X_scaled)
            except: pass

        preds_decoded = le.inverse_transform(preds)

        results = []
        for i, val in enumerate(preds_decoded):
            row = df_new.iloc[i].to_dict()
            # IMPORTANTE: Convertir a str/float nativo de Python para que FastAPI no se queje
            row['Predicción'] = str(val) 
            if probs is not None:
                row['Confianza'] = round(float(max(probs[i])), 4)
            results.append(row)

        # Retornamos el JSON sanitizado
        return convert_numpy({
            "preview": results[:100], 
            "total_rows": len(results)
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"error": f"Error en inferencia: {str(e)}"}


# ==========================================
# 4. ROUTER ORIGINAL
# ==========================================
@app.post("/api/classify-stream")
async def classify_endpoint(config: ClassificationConfig):
    return StreamingResponse(classification_stream(config), media_type="text/event-stream")