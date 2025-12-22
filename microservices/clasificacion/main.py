import os
import json
import asyncio
import numpy as np
import pandas as pd
from bson import ObjectId
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo import MongoClient

# Sklearn & NLP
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

# Config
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

async def classification_stream(config: ClassificationConfig):
    try:
        # 1. BÚSQUEDA ROBUSTA (Igual que antes)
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

        # Convertimos a DataFrame para manejar columnas mixtas
        X = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names", []))
        y = pd.Series(doc["target_data"])

        # LIMPIEZA AUTOMÁTICA: Eliminamos columnas ID si existen (ruido)
        drop_cols = [c for c in X.columns if 'id' in c.lower() or 'código' in c.lower()]
        if drop_cols and len(X.columns) > len(drop_cols): # Solo borrar si quedan otras columnas
            X = X.drop(columns=drop_cols)

        # 3. DETECCIÓN DE TEXTO (NLP)
        # Identificamos qué columnas son texto y cuáles numéricas
        text_cols = X.select_dtypes(include=['object', 'string']).columns
        num_cols = X.select_dtypes(include=['number']).columns

        # Creamos un Transformador Híbrido
        transformers = []
        if len(text_cols) > 0:
            # Si hay texto -> TF-IDF (Convierte texto a matriz numérica)
            transformers.append(('text', TfidfVectorizer(max_features=1000, stop_words='english'), text_cols[0])) # Usamos la primera col de texto principal
        
        if len(num_cols) > 0:
            # Si hay números -> Imputer (Rellena nulos)
            transformers.append(('num', SimpleImputer(strategy='mean'), num_cols))

        preprocessor = ColumnTransformer(transformers=transformers, remainder='drop')

        # Codificar Target
        le = LabelEncoder()
        y_encoded = le.fit_transform(y)
        class_names = [str(c) for c in le.classes_]

        # Split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded, test_size=config.testSize, random_state=42
        )

        yield f"data: {json.dumps({'status': 'training', 'epoch': 0, 'accuracy': 0, 'message': 'Vectorizando textos...'})}\n\n"
        await asyncio.sleep(0.5)

        # 4. CONFIGURAR MODELO (Pipeline)
        clf = None
        if config.algorithm == 'rf':
            clf = RandomForestClassifier(n_estimators=100, random_state=42)
        elif config.algorithm == 'svc':
            clf = SVC(probability=True, kernel='linear', random_state=42) # Kernel linear va mejor para texto
        elif config.algorithm == 'knn':
            clf = KNeighborsClassifier(n_neighbors=5)
        else:
            clf = LogisticRegression(max_iter=1000)

        # Pipeline: Preproceso (TF-IDF) -> Clasificador
        model = Pipeline(steps=[('preprocessor', preprocessor), ('classifier', clf)])

        # 5. ENTRENAMIENTO
        # Entrenamos de verdad
        model.fit(X_train, y_train)
        
        final_acc = model.score(X_test, y_test)

        # Simulación visual de progreso
        steps = 8
        for i in range(1, steps + 1):
            await asyncio.sleep(0.1)
            progress_val = min((i / steps) * final_acc, final_acc)
            step_data = {
                'status': 'training', 
                'epoch': i, 
                'accuracy': round(progress_val, 2),
                'message': f'Entrenando epoch {i}/{steps}...'
            }
            yield f"data: {json.dumps(step_data)}\n\n"

        # 6. RESULTADOS
        y_pred = model.predict(X_test)
        
        # Métricas
        precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average='weighted', zero_division=0)
        cm = confusion_matrix(y_test, y_pred)

        # Feature Importance (Extract from pipeline)
        feat_imp = []
        try:
            # Intentamos sacar nombres de features del TF-IDF
            classifier = model.named_steps['classifier']
            preproc = model.named_steps['preprocessor']
            
            # Obtener nombres de features transformados
            feature_names = []
            if len(text_cols) > 0:
                vec = preproc.named_transformers_['text']
                feature_names.extend(vec.get_feature_names_out())
            if len(num_cols) > 0:
                feature_names.extend(num_cols)

            # Obtener importancia
            importances = []
            if hasattr(classifier, 'feature_importances_'):
                importances = classifier.feature_importances_
            elif hasattr(classifier, 'coef_'):
                importances = np.abs(classifier.coef_[0])

            # Mapear
            if len(importances) > 0 and len(importances) == len(feature_names):
                feat_imp = [{"name": str(name), "value": round(imp, 3)} for name, imp in zip(feature_names, importances)]
                feat_imp = sorted(feat_imp, key=lambda x: x['value'], reverse=True)[:10]
        except Exception as e:
            print(f"No se pudo extraer feature importance: {e}")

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
        
        yield f"data: {json.dumps(final_payload)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        yield f"data: {json.dumps({'status': 'error', 'message': str(e)})}\n\n"

@app.post("/api/classify-stream")
async def classify_endpoint(config: ClassificationConfig):
    return StreamingResponse(classification_stream(config), media_type="text/event-stream")