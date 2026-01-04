import os
import json
import asyncio
import numpy as np
import pandas as pd
from datetime import datetime
from typing import Optional # <--- IMPORTANTE
from bson import ObjectId
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo import MongoClient

# Sklearn & NLP imports...
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

app = FastAPI()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ClassificationConfig(BaseModel):
    datasetId: str
    algorithm: str
    testSize: float = 0.2
    sql_history_id: Optional[int] = None # <--- NUEVO CAMPO RECIBIDO DE NODE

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

        # 2. PREPARACIÓN DE DATOS
        if "features_data" not in doc or "target_data" not in doc:
            raise ValueError("Faltan datos en el dataset.")

        X = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names", []))
        y = pd.Series(doc["target_data"])

        drop_cols = [c for c in X.columns if 'id' in c.lower() or 'código' in c.lower()]
        if drop_cols and len(X.columns) > len(drop_cols):
            X = X.drop(columns=drop_cols)

        # 3. DETECCIÓN DE TEXTO (NLP)
        text_cols = X.select_dtypes(include=['object', 'string']).columns
        num_cols = X.select_dtypes(include=['number']).columns

        transformers = []
        if len(text_cols) > 0:
            transformers.append(('text', TfidfVectorizer(max_features=1000, stop_words='english'), text_cols[0]))
        if len(num_cols) > 0:
            transformers.append(('num', SimpleImputer(strategy='mean'), num_cols))

        preprocessor = ColumnTransformer(transformers=transformers, remainder='drop')

        le = LabelEncoder()
        y_encoded = le.fit_transform(y)
        class_names = [str(c) for c in le.classes_]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded, test_size=config.testSize, random_state=42
        )

        yield f"data: {json.dumps({'status': 'training', 'epoch': 0, 'accuracy': 0, 'message': 'Vectorizando textos...'})}\n\n"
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

        model = Pipeline(steps=[('preprocessor', preprocessor), ('classifier', clf)])

        # 5. ENTRENAMIENTO
        model.fit(X_train, y_train)
        final_acc = model.score(X_test, y_test)

        steps = 8
        for i in range(1, steps + 1):
            await asyncio.sleep(0.1)
            progress_val = min((i / steps) * final_acc, final_acc)
            yield f"data: {json.dumps({'status': 'training', 'epoch': i, 'accuracy': round(progress_val, 2), 'message': f'Entrenando epoch {i}/{steps}...'})}\n\n"

        # 6. RESULTADOS
        y_pred = model.predict(X_test)
        precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average='weighted', zero_division=0)
        cm = confusion_matrix(y_test, y_pred)

        feat_imp = []
        try:
            classifier = model.named_steps['classifier']
            preproc = model.named_steps['preprocessor']
            feature_names = []
            if len(text_cols) > 0:
                vec = preproc.named_transformers_['text']
                feature_names.extend(vec.get_feature_names_out())
            if len(num_cols) > 0:
                feature_names.extend(num_cols)

            importances = []
            if hasattr(classifier, 'feature_importances_'):
                importances = classifier.feature_importances_
            elif hasattr(classifier, 'coef_'):
                importances = np.abs(classifier.coef_[0])

            if len(importances) > 0 and len(importances) == len(feature_names):
                feat_imp = [{"name": str(name), "value": round(imp, 3)} for name, imp in zip(feature_names, importances)]
                feat_imp = sorted(feat_imp, key=lambda x: x['value'], reverse=True)[:10]
        except Exception:
            pass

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

        # --- GUARDAR EN MONGO CON VINCULACIÓN SQL ---
        try:
            mongo_record = {
                "dataset_id": doc["_id"],
                "sql_history_ref": config.sql_history_id, # <--- GUARDAMOS LA REFERENCIA AQUÍ
                "type": "classification",
                "algorithm": config.algorithm,
                "config": config.dict(),
                "created_at": datetime.now(),
                "results": final_payload["results"]
            }
            result_db = db.analysis_results.insert_one(mongo_record)
            final_payload["result_id"] = str(result_db.inserted_id)
            print(f"Clasificación guardada. Ref SQL: {config.sql_history_id}")
        except Exception as db_err:
            print(f"Error Mongo: {db_err}")
        # ---------------------------------------
        
        yield f"data: {json.dumps(final_payload)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        yield f"data: {json.dumps({'status': 'error', 'message': str(e)})}\n\n"

@app.post("/api/classify-stream")
async def classify_endpoint(config: ClassificationConfig):
    return StreamingResponse(classification_stream(config), media_type="text/event-stream")