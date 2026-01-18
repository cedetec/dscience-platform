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
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.mixture import GaussianMixture
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score, davies_bouldin_score
# Imports para inferencia DBSCAN (si fuera necesario KNN)
from sklearn.neighbors import KNeighborsClassifier

app = FastAPI()

# --- CONFIGURACIÓN MONGO ---
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# --- CONFIGURACIÓN STORAGE MODELOS ---
MODELS_DIR = "/app/models_storage"
if not os.path.exists(MODELS_DIR):
    os.makedirs(MODELS_DIR)

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
# 1. GENERADOR DE STREAMING (Lógica Completa)
# ==========================================
async def clustering_generator(config: ClusteringConfig):
    try:
        # --- 1. RECUPERAR DATOS ---
        doc = None
        if ObjectId.is_valid(config.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(config.datasetId)})
        
        if not doc:
            # Fallback IDs
            try:
                numeric_id = int(config.datasetId)
                doc = db.processed_data.find_one({"id": numeric_id})
            except ValueError:
                pass
        
        if not doc:
            yield f"data: {json.dumps({'status': 'error', 'message': 'Dataset no encontrado'})}\n\n"
            return

        if "features_data" not in doc:
            yield f"data: {json.dumps({'status': 'error', 'message': 'Dataset sin features'})}\n\n"
            return
            
        feature_names = doc.get("feature_names", [])
        raw_data = doc["features_data"]
        
        X = pd.DataFrame(raw_data)
        X = X.fillna(0) 
        
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # --- 2. PCA ---
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X_scaled)
        
        yield f"data: {json.dumps({'status': 'training', 'iter': 0, 'inertia': 0, 'message': 'Inicializando modelo...'})}\n\n"
        await asyncio.sleep(0.5)

        # --- 3. ENTRENAMIENTO ---
        labels = []
        final_inertia = 0.0
        
        if config.algorithm == 'kmeans':
            model = KMeans(n_clusters=config.clustersK, max_iter=config.maxIter, random_state=42)
            labels = model.fit_predict(X_scaled)
            final_inertia = model.inertia_
            
        elif config.algorithm == 'dbscan':
            model = DBSCAN(eps=config.eps, min_samples=config.minSamples)
            labels = model.fit_predict(X_scaled)
            # Simular inercia basada en ruido
            noise_points = np.sum(labels == -1)
            final_inertia = float(noise_points * 100) 
            
        elif config.algorithm == 'gmm':
            model = GaussianMixture(n_components=config.clustersK, max_iter=config.maxIter, random_state=42)
            labels = model.fit_predict(X_scaled)
            final_inertia = model.bic(X_scaled)

        else: # Default Kmeans
            model = KMeans(n_clusters=3)
            labels = model.fit_predict(X_scaled)
            final_inertia = model.inertia_

        # --- 4. STREAMING DE PROGRESO (Simulado) ---
        total_steps = 10 
        for i in range(1, total_steps + 1):
            await asyncio.sleep(0.05) 
            progress_data = {
                "status": "training",
                "iter": int((i / total_steps) * config.maxIter),
                "inertia": round(final_inertia, 2),
                "message": f"Optimizando iteración {i}/{total_steps}..."
            }
            yield f"data: {json.dumps(progress_data)}\n\n"

        # --- 5. MÉTRICAS ---
        unique_labels = set(labels)
        n_clusters_found = len(unique_labels) - (1 if -1 in unique_labels else 0)

        sil_score = 0
        db_score = 0
        if n_clusters_found > 1:
            sample_size = 2000 if len(X_scaled) > 2000 else None
            sil_score = silhouette_score(X_scaled, labels, sample_size=sample_size)
            db_score = davies_bouldin_score(X_scaled, labels)

        # --- 6. PREPARAR RESPUESTA ---
        scatter_data = []
        limit = min(len(X_pca), 1000)
        for i in range(limit):
            scatter_data.append({
                "x": round(float(X_pca[i, 0]), 2),
                "y": round(float(X_pca[i, 1]), 2),
                "cluster": int(labels[i])
            })

        # Perfiles
        df_temp = X.copy()
        df_temp['cluster'] = labels
        cluster_stats = df_temp.groupby('cluster').mean(numeric_only=True).to_dict(orient='index')
        interpretable_stats = {str(k): {f: round(v, 2) for f, v in val.items()} for k, val in cluster_stats.items()}

        # Lista etiquetada para preview
        full_list_labeled = []
        limit_rows = min(len(X), 100) # Solo preview pequeño para no saturar red
        for i in range(limit_rows):
            row_dict = X.iloc[i].to_dict()
            row_dict['cluster_id'] = int(labels[i])
            full_list_labeled.append(row_dict)

        # RESPUESTA FINAL
        stream_response = {
            "status": "completed",
            "result_id": "stream_only", # No guardamos en mongo en modo stream para ahorrar espacio
            "metrics": {
                "silhouette": round(sil_score, 3),
                "davies_bouldin": round(db_score, 3),
                "inertia": round(final_inertia, 2),
                "n_clusters": n_clusters_found
            },
            "scatter_data": scatter_data,
            "cluster_profiles": interpretable_stats,
            "labeled_data_preview": full_list_labeled
        }
        
        yield f"data: {json.dumps(stream_response)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        error_msg = {"status": "error", "message": str(e)}
        yield f"data: {json.dumps(error_msg)}\n\n"


# ==========================================
# 2. ENDPOINT DE GUARDADO
# ==========================================
@app.post("/save_model")
def save_model_endpoint(req: SaveModelRequest):
    try:
        # A. Recuperar Dataset
        doc = None
        if ObjectId.is_valid(req.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(req.datasetId)})
        
        # Fallbacks (simple)
        if not doc:
             try:
                doc = db.processed_data.find_one({"id": int(req.datasetId)})
             except: pass

        if not doc:
            return {"ok": False, "error": "Dataset no encontrado"}

        # B. Re-entrenar modelo para guardar
        raw_data = doc["features_data"]
        feature_names = doc.get("feature_names", [])
        
        X = pd.DataFrame(raw_data)
        X = X.fillna(0)
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        algo = req.config.get("algorithm", "kmeans")
        model = None
        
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
            model.fit(X_scaled)
        elif algo == 'gmm':
             model = GaussianMixture(
                n_components=int(req.config.get("clustersK", 3)),
                max_iter=int(req.config.get("maxIter", 100)),
                random_state=42
            )
             model.fit(X_scaled)
        
        # C. Guardar Artefacto
        artifact = {
            "model": model,
            "scaler": scaler,
            "feature_names": feature_names,
            "algorithm": algo,
            # Guardamos datos crudos para KNN si es DBSCAN
            "X_train": X_scaled if algo == 'dbscan' else None,
            "labels_train": model.labels_ if algo == 'dbscan' else None
        }
        
        filename = f"model_{uuid.uuid4().hex}.joblib"
        file_path = os.path.join(MODELS_DIR, filename)
        
        joblib.dump(artifact, file_path)
        
        # D. Guardar Metadata en Mongo
        metadata_doc = {
            "dataset_source_id": str(doc["_id"]),
            "algorithm": algo,
            "parameters": req.config,
            "cluster_mapping": req.cluster_names,
            "created_at": datetime.utcnow(),
            "type": "model_metadata"
        }
        
        mongo_res = db.model_metadata.insert_one(metadata_doc)
        
        return {
            "ok": True,
            "modelo_uri": file_path,
            "mongo_ref": str(mongo_res.inserted_id)
        }

    except Exception as e:
        print(f"Error saving model: {str(e)}")
        return {"ok": False, "error": str(e)}

# ==========================================
# 3. ENDPOINT DE INFERENCIA
# ==========================================
@app.post("/predict")
async def predict_endpoint(
    file: UploadFile = File(...),
    x_model_path: str = Header(None), 
    x_mongo_ref: str = Header(None)   
):
    try:
        # A. Cargar metadata
        meta_doc = db.model_metadata.find_one({"_id": ObjectId(x_mongo_ref)})
        if not meta_doc:
            return {"error": "Metadata no encontrada"}
            
        cluster_mapping = meta_doc.get("cluster_mapping", {})
        algorithm = meta_doc.get("algorithm", "kmeans")

        # B. Cargar Modelo Físico
        if not os.path.exists(x_model_path):
             return {"error": f"Modelo no encontrado: {x_model_path}"}
             
        artifact = joblib.load(x_model_path)
        model = artifact["model"]
        scaler = artifact["scaler"]

        # C. Leer datos nuevos
        contents = await file.read()
        import io
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))
            
        df_clean = df.fillna(0)
        X_new = df_clean.select_dtypes(include=[np.number])
        
        # Validar columnas (opcional pero recomendado)
        # if artifact["feature_names"]: ...

        X_scaled = scaler.transform(X_new)

        # D. Predecir
        labels = []
        
        if algorithm == 'kmeans' or algorithm == 'gmm':
            labels = model.predict(X_scaled)
            
        elif algorithm == 'dbscan':
            # Implementación KNN para DBSCAN
            from sklearn.neighbors import KNeighborsClassifier
            X_train = artifact.get("X_train")
            y_train = artifact.get("labels_train")
            
            if X_train is not None:
                knn = KNeighborsClassifier(n_neighbors=1)
                knn.fit(X_train, y_train)
                labels = knn.predict(X_scaled)
            else:
                return {"error": "Este modelo DBSCAN no soporta inferencia (falta X_train)"}

        # E. Mapear resultados
        results = []
        for i, label in enumerate(labels):
            label_str = str(label)
            cluster_name = cluster_mapping.get(label_str, f"Grupo {label}")
            
            row = df.iloc[i].to_dict()
            row['cluster_predicho'] = cluster_name
            results.append(row)

        return {
            "preview": results[:100],
            "total_rows": len(results)
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"error": str(e)}

# --- ENDPOINT STREAMING ---
@app.post("/api/cluster-stream")
async def cluster_stream(config: ClusteringConfig):
    return StreamingResponse(clustering_generator(config), media_type="text/event-stream")

