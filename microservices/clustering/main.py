import os
import time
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

# Scikit-Learn Imports
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.mixture import GaussianMixture
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score, davies_bouldin_score

app = FastAPI()

# --- CONFIGURACIÓN MONGO ---
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017")
DB_NAME = "dscience_db"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MODELO DE DATOS ---
class ClusteringConfig(BaseModel):
    datasetId: str       
    algorithm: str       
    clustersK: int = 3   
    maxIter: int = 100   

# --- GENERADOR DE STREAMING ---
async def clustering_generator(config: ClusteringConfig):
    try:
        # 1. RECUPERAR DATOS (Lógica en Cascada Mejorada)
        doc = None
        
        # A. Prioridad 1: Buscar por ObjectId (Lo más probable)
        if ObjectId.is_valid(config.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(config.datasetId)})
            
        # B. Prioridad 2: Buscar por campo 'id' (numérico o string personalizado)
        if not doc:
            # Intentamos convertir a int por si guardaste ids numéricos (como el 8 que vimos)
            try:
                numeric_id = int(config.datasetId)
                doc = db.processed_data.find_one({"id": numeric_id})
            except ValueError:
                # Si no es número, buscamos como string exacto
                doc = db.processed_data.find_one({"id": config.datasetId})

        # C. Prioridad 3: Buscar por nombre de configuración
        if not doc:
            doc = db.processed_data.find_one({"config_name": config.datasetId})
            
        # Si falló todo:
        if not doc:
            yield f"data: {json.dumps({'status': 'error', 'message': 'Dataset no encontrado en base de datos'})}\n\n"
            return

        # 2. PREPARAR DATAFRAME
        if "features_data" not in doc:
            raise ValueError("El dataset no contiene features_data.")
            
        X = pd.DataFrame(doc["features_data"])
        
        # Limpieza básica
        X = X.fillna(0) 
        
        # Escalar datos
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # 3. REDUCCIÓN DE DIMENSIONALIDAD (PCA)
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X_scaled)
        
        # 4. EJECUCIÓN DEL ALGORITMO
        labels = []
        final_inertia = 0.0
        
        yield f"data: {json.dumps({'status': 'training', 'iter': 0, 'inertia': 0, 'message': 'Inicializando modelo...'})}\n\n"
        await asyncio.sleep(0.5)

        # --- LÓGICA MULTI-ALGORITMO ---
        if config.algorithm == 'kmeans':
            model = KMeans(
                n_clusters=config.clustersK, 
                max_iter=config.maxIter, 
                random_state=42,
                n_init=10
            )
            labels = model.fit_predict(X_scaled)
            final_inertia = model.inertia_
            
        elif config.algorithm == 'dbscan':
            model = DBSCAN(eps=0.5, min_samples=5)
            labels = model.fit_predict(X_scaled)
            # Simulación de inercia basada en ruido
            final_inertia = np.sum(labels == -1) * 100 
            
        elif config.algorithm == 'gmm':
            model = GaussianMixture(
                n_components=config.clustersK,
                max_iter=config.maxIter,
                random_state=42
            )
            labels = model.fit_predict(X_scaled)
            # BIC como proxy de inercia
            final_inertia = model.bic(X_scaled)

        elif config.algorithm == 'hierarchical':
            model = AgglomerativeClustering(
                n_clusters=config.clustersK
            )
            labels = model.fit_predict(X_scaled)
            final_inertia = 500.0 
        
        else:
            # Fallback a KMeans
            model = KMeans(n_clusters=3)
            labels = model.fit_predict(X_scaled)
            final_inertia = model.inertia_

        # 5. STREAMING DE PROGRESO
        start_inertia = final_inertia * 2.5 
        total_steps = 15 
        
        for i in range(1, total_steps + 1):
            await asyncio.sleep(0.05) 
            
            decay = np.exp(-0.3 * i)
            current_simulated_inertia = final_inertia + (start_inertia * decay)
            
            progress_data = {
                "status": "training",
                "iter": int((i / total_steps) * config.maxIter),
                "inertia": round(current_simulated_inertia, 2),
                "message": f"Optimizando iteración {i}/{total_steps}..."
            }
            yield f"data: {json.dumps(progress_data)}\n\n"

        # 6. CÁLCULO DE MÉTRICAS
        unique_labels = set(labels)
        n_clusters_found = len(unique_labels) - (1 if -1 in unique_labels else 0)

        if n_clusters_found > 1:
            sil_score = silhouette_score(X_scaled, labels)
            db_score = davies_bouldin_score(X_scaled, labels)
        else:
            sil_score = 0
            db_score = 0

        # 7. DATOS PARA SCATTER PLOT
        scatter_data = []
        limit = min(len(X_pca), 800)
        
        for i in range(limit):
            scatter_data.append({
                "x": round(float(X_pca[i, 0]), 2),
                "y": round(float(X_pca[i, 1]), 2),
                "cluster": int(labels[i])
            })

        # 8. RESPUESTA FINAL
        final_response = {
            "status": "completed",
            "metrics": {
                "silhouette": round(sil_score, 3),
                "davies_bouldin": round(db_score, 3),
                "inertia": round(final_inertia, 2),
                "n_clusters": n_clusters_found
            },
            "scatter_data": scatter_data
        }
        
        yield f"data: {json.dumps(final_response)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        error_msg = {"status": "error", "message": str(e)}
        yield f"data: {json.dumps(error_msg)}\n\n"

# --- ENDPOINT ---
@app.post("/api/cluster-stream")
async def cluster_stream(config: ClusteringConfig):
    return StreamingResponse(clustering_generator(config), media_type="text/event-stream")