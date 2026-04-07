import os
import json
import asyncio
import numpy as np
import pandas as pd
import joblib 
import uuid
import time
from datetime import datetime
from typing import Optional, List, Dict, Any
from bson import ObjectId
from fastapi import FastAPI, UploadFile, File, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo import MongoClient
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, f1_score, precision_score, confusion_matrix, recall_score, precision_recall_fscore_support
from sklearn.impute import SimpleImputer

app = FastAPI()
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
    config: dict = {} 

class SaveModelRequest(BaseModel):
    datasetId: str
    config: dict
    cluster_names: dict = {} 

# ==========================================
# 1. STREAMING DE ENTRENAMIENTO
# ==========================================
async def classification_stream(config: ClassificationConfig):
    try:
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

        clf = None
        params = config.config

        if config.algorithm == 'rf':
            n_estimators = int(params.get("n_estimators", 100))
            max_depth = params.get("max_depth")
            max_depth = int(max_depth) if max_depth else None
            clf = RandomForestClassifier(n_estimators=n_estimators, max_depth=max_depth, random_state=42)
            
        elif config.algorithm == 'svm': 
            C = float(params.get("C", 1.0))
            kernel = params.get("kernel", "linear")
            clf = SVC(probability=True, kernel=kernel, C=C, random_state=42)
            
        elif config.algorithm == 'knn':
            n_neighbors = int(params.get("n_neighbors", 5))
            clf = KNeighborsClassifier(n_neighbors=n_neighbors)
            
        elif config.algorithm == 'lr': 
            max_iter = int(params.get("max_iter", 1000))
            C = float(params.get("C", 1.0))
            clf = LogisticRegression(max_iter=max_iter, C=C)
            
        else: # Fallback seguro
            clf = RandomForestClassifier(n_estimators=100, random_state=42)

        clf.fit(X_train, y_train)
        final_acc = clf.score(X_test, y_test)

        steps = 5
        for i in range(1, steps + 1):
            await asyncio.sleep(0.1)
            progress_val = min((i / steps) * final_acc, final_acc)
            yield f"data: {json.dumps({'status': 'training', 'epoch': i, 'accuracy': round(progress_val, 2), 'message': f'Epoch {i}/{steps}'})}\n\n"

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
                "confusion_matrix": cm.tolist(), 
                "classes": class_names,
                "feature_importance": feat_imp
            }
        }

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
# 2. ENDPOINT GUARDAR MODELO 
# ==========================================
@app.post("/save_model")
def save_model_endpoint(req: SaveModelRequest):
    try:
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

        X = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names", []))
        y = pd.Series(doc["target_data"])

        drop_cols = [c for c in X.columns if "id" in c.lower() or "código" in c.lower()]
        if drop_cols and len(X.columns) > len(drop_cols):
            X = X.drop(columns=drop_cols)

        X = X.fillna(0)

        X_num = X.select_dtypes(include=[np.number])
        n_rows = int(X_num.shape[0])
        n_features = int(X_num.shape[1])

        if n_rows == 0 or n_features == 0:
            return {"ok": False, "error": "Dataset vacío o sin features numéricas"}

        le = LabelEncoder()
        y_encoded = le.fit_transform(y.astype(str))
        classes = [str(c) for c in le.classes_]
        n_classes = int(len(classes))

        start_time = time.time()

        test_size = float(req.config.get("testSize", 0.2))
        X_train, X_test, y_train, y_test = train_test_split(
            X_num, y_encoded, test_size=test_size, random_state=42, stratify=y_encoded if n_classes > 1 else None
        )

        scaler_eval = StandardScaler()
        X_train_s = scaler_eval.fit_transform(X_train)
        X_test_s = scaler_eval.transform(X_test)

        algo = req.config.get("algorithm", "rf")
        params = req.config 

 
        if algo == "rf":
            n_estimators = int(params.get("n_estimators", 100))
            max_depth = params.get("max_depth")
            max_depth = int(max_depth) if max_depth else None
            clf_eval = RandomForestClassifier(n_estimators=n_estimators, max_depth=max_depth, random_state=42)
            
        elif algo == "svm":
            C = float(params.get("C", 1.0))
            kernel = params.get("kernel", "linear")
            clf_eval = SVC(probability=True, kernel=kernel, C=C, random_state=42)
            
        elif algo == "knn":
            n_neighbors = int(params.get("n_neighbors", 5))
            clf_eval = KNeighborsClassifier(n_neighbors=n_neighbors)
            
        elif algo == "lr":
            max_iter = int(params.get("max_iter", 1000))
            C = float(params.get("C", 1.0))
            clf_eval = LogisticRegression(max_iter=max_iter, C=C)
            
        else:
            clf_eval = RandomForestClassifier(n_estimators=100, random_state=42)

        clf_eval.fit(X_train_s, y_train)
        y_pred = clf_eval.predict(X_test_s)

        metrics = {
            "accuracy": float(accuracy_score(y_test, y_pred)),
            "f1_macro": float(f1_score(y_test, y_pred, average="macro", zero_division=0)),
            "precision_macro": float(precision_score(y_test, y_pred, average="macro", zero_division=0)),
            "recall_macro": float(recall_score(y_test, y_pred, average="macro", zero_division=0)),
            "n_classes": n_classes,
            "test_size": test_size,
        }

        try:
            cm = confusion_matrix(y_test, y_pred, labels=list(range(n_classes)))
            metrics["confusion_matrix"] = {
                "labels": classes,
                "matrix": cm.tolist(),
            }
        except:
            pass

        duration_sec = float(time.time() - start_time)

        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X_num)

        if algo == "rf":
            n_estimators = int(params.get("n_estimators", 100))
            max_depth = params.get("max_depth")
            max_depth = int(max_depth) if max_depth else None
            clf = RandomForestClassifier(n_estimators=n_estimators, max_depth=max_depth, random_state=42)
        elif algo == "svm":
            C = float(params.get("C", 1.0))
            kernel = params.get("kernel", "linear")
            clf = SVC(probability=True, kernel=kernel, C=C, random_state=42)
        elif algo == "knn":
            n_neighbors = int(params.get("n_neighbors", 5))
            clf = KNeighborsClassifier(n_neighbors=n_neighbors)
        elif algo == "lr":
            max_iter = int(params.get("max_iter", 1000))
            C = float(params.get("C", 1.0))
            clf = LogisticRegression(max_iter=max_iter, C=C)
        else:
            clf = RandomForestClassifier(n_estimators=100, random_state=42)

        clf.fit(X_scaled, y_encoded)

        artifact = {
            "model": clf,
            "scaler": scaler,
            "label_encoder": le,
            "mappings": mappings,
            "feature_names_in": list(X_num.columns),
            "algorithm": algo,
            "type": "classification",
        }

        filename = f"clf_{uuid.uuid4().hex}.joblib"
        file_path = os.path.join(MODELS_DIR, filename)
        joblib.dump(artifact, file_path)


        dataset_name = doc.get("config_name") or doc.get("filename") or str(doc.get("_id"))
        metadata_doc = {
            "dataset_source_id": str(doc["_id"]),
            "dataset_name": dataset_name,
            "algorithm": algo,
            "parameters": req.config,
            "classes": classes,
            "created_at": datetime.utcnow(),
            "type": "model_metadata_classification",
            "metrics": metrics,
            "duration_sec": duration_sec,
        }
        mongo_res = db.model_metadata.insert_one(metadata_doc)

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
                "target_column": "target_data",  
            },
        }

    except Exception as e:
        print(f"Error saving: {e}")
        return {"ok": False, "error": str(e)}



# ==========================================
# 4. ROUTER 
# ==========================================
@app.post("/api/classify-stream")
async def classify_endpoint(config: ClassificationConfig):
    return StreamingResponse(classification_stream(config), media_type="text/event-stream")