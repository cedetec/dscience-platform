import os
import json
import asyncio
import numpy as np
import pandas as pd
import joblib 
import uuid 
from datetime import datetime 
from typing import Optional, Dict
from bson import ObjectId
from fastapi import FastAPI, Request, UploadFile, File, Header 
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo import MongoClient

# Scikit-Learn Imports
from sklearn.cluster import KMeans, DBSCAN
from sklearn.mixture import GaussianMixture
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.metrics import silhouette_score, davies_bouldin_score
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.neighbors import KNeighborsClassifier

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
    if isinstance(obj, np.integer): return int(obj)
    elif isinstance(obj, np.floating): return float(obj)
    elif isinstance(obj, np.ndarray): return obj.tolist()
    elif isinstance(obj, dict): return {k: convert_numpy(v) for k, v in obj.items()}
    elif isinstance(obj, list): return [convert_numpy(i) for i in obj]
    return obj

# --- MODELOS DE DATOS ---
class ClusteringConfig(BaseModel):
    datasetId: str       
    algorithm: str       
    clustersK: int = 3      
    maxIter: int = 100      
    eps: float = 0.5        
    minSamples: int = 5     
    sql_history_id: Optional[int] = None 

class SaveModelRequest(BaseModel):
    datasetId: str
    config: Dict
    cluster_names: Dict[str, str]

# ==========================================
# 1. STREAMING DE ENTRENAMIENTO
# ==========================================
async def clustering_generator(config: ClusteringConfig):
    try:
        # A. Recuperar Datos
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

        if "features_data" not in doc:
            yield f"data: {json.dumps({'status': 'error', 'message': 'Dataset sin features'})}\n\n"
            return
            
        # Feature Engineering (Ya viene pre-procesado de Mongo, asumimos numérico)
        X = pd.DataFrame(doc["features_data"], columns=doc.get("feature_names", []))
        X = X.fillna(0)
        
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # PCA para visualización
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X_scaled)
        
        yield f"data: {json.dumps({'status': 'training', 'iter': 0, 'inertia': 0, 'message': 'Inicializando modelo...'})}\n\n"
        await asyncio.sleep(0.5)

        # B. Entrenar Modelo
        labels = []
        final_inertia = 0.0
        model = None
        
        if config.algorithm == 'kmeans':
            model = KMeans(n_clusters=config.clustersK, max_iter=config.maxIter, random_state=42)
            labels = model.fit_predict(X_scaled)
            final_inertia = model.inertia_
            
        elif config.algorithm == 'dbscan':
            model = DBSCAN(eps=config.eps, min_samples=config.minSamples)
            labels = model.fit_predict(X_scaled)
            noise_points = np.sum(labels == -1)
            final_inertia = float(noise_points * 100)
            
        elif config.algorithm == 'gmm':
            model = GaussianMixture(n_components=config.clustersK, max_iter=config.maxIter, random_state=42)
            labels = model.fit_predict(X_scaled)
            final_inertia = model.bic(X_scaled)

        else: # Default
            model = KMeans(n_clusters=3)
            labels = model.fit_predict(X_scaled)
            final_inertia = model.inertia_

        # C. Simulación de Progreso
        total_steps = 8
        for i in range(1, total_steps + 1):
            await asyncio.sleep(0.05) 
            progress_data = {
                "status": "training",
                "iter": int((i / total_steps) * config.maxIter),
                "inertia": round(final_inertia, 2),
                "message": f"Agrupando iteración {i}/{total_steps}..."
            }
            yield f"data: {json.dumps(progress_data)}\n\n"

        # D. Métricas
        unique_labels = set(labels)
        n_clusters_found = len(unique_labels) - (1 if -1 in unique_labels else 0)

        sil_score = 0
        db_score = 0
        if n_clusters_found > 1:
            sample_size = 2000 if len(X_scaled) > 2000 else None
            sil_score = silhouette_score(X_scaled, labels, sample_size=sample_size)
            db_score = davies_bouldin_score(X_scaled, labels)

        # E. Respuesta Final
        scatter_data = []
        limit = min(len(X_pca), 1000)
        for i in range(limit):
            scatter_data.append({
                "x": round(float(X_pca[i, 0]), 2),
                "y": round(float(X_pca[i, 1]), 2),
                "cluster": int(labels[i])
            })

        # Perfiles de Clusters
        df_temp = X.copy()
        df_temp['cluster'] = labels
        cluster_stats = df_temp.groupby('cluster').mean(numeric_only=True).to_dict(orient='index')
        interpretable_stats = {str(k): {f: round(v, 2) for f, v in val.items()} for k, val in cluster_stats.items()}

        final_response = {
            "status": "completed",
            "result_id": "stream_only",
            "metrics": {
                "silhouette": round(sil_score, 3),
                "davies_bouldin": round(db_score, 3),
                "inertia": round(final_inertia, 2),
                "n_clusters": n_clusters_found
            },
            "scatter_data": scatter_data,
            "cluster_profiles": interpretable_stats
        }
        
        # Guardar Log
        try:
            mongo_record = {
                "dataset_id": doc["_id"],
                "sql_history_ref": config.sql_history_id,
                "type": "clustering_log",
                "algorithm": config.algorithm,
                "config": config.dict(),
                "created_at": datetime.utcnow(),
                "results": final_response
            }
            db.analysis_results.insert_one(mongo_record)
        except: pass

        yield f"data: {json.dumps(convert_numpy(final_response))}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        yield f"data: {json.dumps({'status': 'error', 'message': str(e)})}\n\n"


# ==========================================
# 2. ENDPOINT DE GUARDADO (PERSISTENCIA COMPLETA)
# ==========================================
@app.post("/save_model")
def save_model_endpoint(req: SaveModelRequest):
    try:
        # A. Recuperar Dataset
        doc = None
        if ObjectId.is_valid(req.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(req.datasetId)})
        if not doc:
             try: doc = db.processed_data.find_one({"id": int(req.datasetId)})
             except: pass
        if not doc: return {"ok": False, "error": "Dataset no encontrado"}

        # --- RECUPERAR MAPPINGS (Si existen) ---
        mappings = doc.get("mappings", {})
        # ---------------------------------------

        # B. Re-entrenar modelo
        raw_data = doc["features_data"]
        feature_names = doc.get("feature_names", [])
        
        X = pd.DataFrame(raw_data)
        X = X.fillna(0)
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        algo = req.config.get("algorithm", "kmeans")
        model = None
        labels = [] # Guardar labels para DBSCAN (KNN training)
        
        if algo == 'kmeans':
            model = KMeans(
                n_clusters=int(req.config.get("clustersK", 3)),
                max_iter=int(req.config.get("maxIter", 100)),
                random_state=42
            )
            model.fit(X_scaled)
        elif algo == 'dbscan':
            model = DBSCAN(
                eps=float(req.config.get("eps", 0.5)),
                min_samples=int(req.config.get("minSamples", 5))
            )
            labels = model.fit_predict(X_scaled) # DBSCAN necesita labels para entrenar KNN después
        elif algo == 'gmm':
             model = GaussianMixture(
                n_components=int(req.config.get("clustersK", 3)),
                max_iter=int(req.config.get("maxIter", 100)),
                random_state=42
            )
             model.fit(X_scaled)
        
        # C. Guardar Artefacto .joblib
        # IMPORTANTE: Guardamos todo lo necesario para reproducir la lógica
        artifact = {
            "model": model,
            "scaler": scaler,
            "mappings": mappings, # <--- Diccionario de traducciones
            "cluster_names": req.cluster_names, # <--- Nombres amigables de clusters
            "feature_names": feature_names,
            "algorithm": algo,
            # Para DBSCAN, necesitamos los datos de entrenamiento para el KNN
            "X_train_dbscan": X_scaled if algo == 'dbscan' else None,
            "y_train_dbscan": labels if algo == 'dbscan' else None
        }
        
        filename = f"cluster_{uuid.uuid4().hex}.joblib"
        file_path = os.path.join(MODELS_DIR, filename)
        joblib.dump(artifact, file_path)
        
        # D. Metadata en Mongo
        metadata_doc = {
            "dataset_source_id": str(doc["_id"]),
            "algorithm": algo,
            "parameters": req.config,
            "cluster_mapping": req.cluster_names,
            "created_at": datetime.utcnow(),
            "type": "model_metadata_clustering"
        }
        mongo_res = db.model_metadata.insert_one(metadata_doc)
        
        return { "ok": True, "modelo_uri": file_path, "mongo_ref": str(mongo_res.inserted_id) }

    except Exception as e:
        print(f"Error saving model: {str(e)}")
        return {"ok": False, "error": str(e)}

# ==========================================
# 3. ENDPOINT DE INFERENCIA
# ==========================================
@app.post("/predict")
async def predict_endpoint(
    file: UploadFile = File(...),
    x_model_path: str = Header(None)
):
    try:
        # A. Cargar Modelo
        if not x_model_path or not os.path.exists(x_model_path):
             return {"error": "Modelo no encontrado"}
             
        artifact = joblib.load(x_model_path)
        model = artifact["model"]
        scaler = artifact["scaler"]
        mappings = artifact.get("mappings", {})
        cluster_names = artifact.get("cluster_names", {}) # Nombres amigables
        feature_names = artifact.get("feature_names", [])
        algorithm = artifact.get("algorithm", "kmeans")

        # B. Leer CSV Nuevo
        contents = await file.read()
        import io
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))
            
        df_processed = df.copy()

        # C. PREPROCESAMIENTO (Aplicar Mappings)
        for col, map_dict in mappings.items():
            if col in df_processed.columns:
                df_processed[col] = df_processed[col].astype(str).map(map_dict).fillna(0)

        # Alinear columnas
        for col in feature_names:
            if col not in df_processed.columns:
                df_processed[col] = 0
                
        # Filtrar solo features esperadas
        X_new = df_processed[feature_names].fillna(0)
        X_scaled = scaler.transform(X_new)

        # D. Inferencia
        labels = []
        
        if algorithm == 'kmeans' or algorithm == 'gmm':
            labels = model.predict(X_scaled)
            
        elif algorithm == 'dbscan':
            # DBSCAN no tiene predict(). Usamos KNN (1 vecino) para asignar al cluster más cercano.
            X_train = artifact.get("X_train_dbscan")
            y_train = artifact.get("y_train_dbscan")
            
            if X_train is not None and y_train is not None:
                knn = KNeighborsClassifier(n_neighbors=1)
                knn.fit(X_train, y_train)
                labels = knn.predict(X_scaled)
            else:
                return {"error": "Modelo DBSCAN corrupto (faltan datos de entrenamiento)"}

        # E. Formatear Respuesta
        results = []
        for i, label in enumerate(labels):
            label_str = str(label)
            # Nombre amigable del cluster (si el usuario lo configuró)
            friendly_name = cluster_names.get(label_str, f"Grupo {label}")
            
            row = df.iloc[i].to_dict()
            row['Predicción'] = label # ID Numérico (para colores en front)
            row['Nombre Grupo'] = friendly_name # Texto legible
            results.append(row)

        return convert_numpy({
            "preview": results[:100],
            "total_rows": len(results)
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"error": str(e)}

# --- ENDPOINT STREAMING ---
@app.post("/api/cluster-stream")
async def cluster_stream(config: ClusteringConfig):
    return StreamingResponse(clustering_generator(config), media_type="text/event-stream")