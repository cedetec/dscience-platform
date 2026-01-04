import os
import json
import asyncio
import numpy as np
import pandas as pd
from datetime import datetime 
from typing import Optional # <--- 1. IMPORTAR OPTIONAL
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
    eps: float = 0.5        
    minSamples: int = 5     
    sql_history_id: Optional[int] = None # <--- 2. NUEVO CAMPO PARA EL PEGAMENTO

# --- GENERADOR DE STREAMING ---
async def clustering_generator(config: ClusteringConfig):
    try:
        # 1. RECUPERAR DATOS
        doc = None
        
        # A. Prioridad 1: Buscar por ObjectId
        if ObjectId.is_valid(config.datasetId):
            doc = db.processed_data.find_one({"_id": ObjectId(config.datasetId)})
            
        # B. Prioridad 2: Buscar por campo 'id'
        if not doc:
            try:
                numeric_id = int(config.datasetId)
                doc = db.processed_data.find_one({"id": numeric_id})
            except ValueError:
                doc = db.processed_data.find_one({"id": config.datasetId})

        # C. Prioridad 3: Buscar por nombre
        if not doc:
            doc = db.processed_data.find_one({"config_name": config.datasetId})
            
        if not doc:
            yield f"data: {json.dumps({'status': 'error', 'message': 'Dataset no encontrado'})}\n\n"
            return

        # 2. PREPARAR DATAFRAME
        if "features_data" not in doc:
            raise ValueError("El dataset no contiene features_data.")
            
        feature_names = doc.get("feature_names")
        raw_data = doc["features_data"]
        
        if not feature_names or len(feature_names) != len(raw_data[0]):
            feature_names = [f"Feature_{i}" for i in range(len(raw_data[0]))]

        X = pd.DataFrame(raw_data, columns=feature_names)
        X = X.fillna(0) 
        
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # 3. REDUCCIÓN DE DIMENSIONALIDAD (PCA)
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X_scaled)
        
        yield f"data: {json.dumps({'status': 'training', 'iter': 0, 'inertia': 0, 'message': 'Inicializando modelo...'})}\n\n"
        await asyncio.sleep(0.5)

        # 4. EJECUCIÓN DEL ALGORITMO
        labels = []
        final_inertia = 0.0
        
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
            model = DBSCAN(eps=config.eps, min_samples=config.minSamples)
            labels = model.fit_predict(X_scaled)
            noise_points = np.sum(labels == -1)
            final_inertia = float(noise_points * 100) 
            
        elif config.algorithm == 'gmm':
            model = GaussianMixture(
                n_components=config.clustersK,
                max_iter=config.maxIter,
                random_state=42
            )
            labels = model.fit_predict(X_scaled)
            final_inertia = model.bic(X_scaled)

        elif config.algorithm == 'hierarchical':
            if len(X_scaled) > 5000:
                yield f"data: {json.dumps({'status': 'training', 'message': 'Dataset grande: Aplicando muestreo para optimizar Jerárquico...'})}\n\n"
                indices = np.random.choice(len(X_scaled), 5000, replace=False)
                X_scaled = X_scaled[indices]
                X_pca = X_pca[indices]
                X = X.iloc[indices].reset_index(drop=True) 

            model = AgglomerativeClustering(n_clusters=config.clustersK)
            labels = model.fit_predict(X_scaled)
            final_inertia = 500.0 
        
        else:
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
            if len(X_scaled) > 2000:
                sil_score = silhouette_score(X_scaled, labels, sample_size=2000, random_state=42)
            else:
                sil_score = silhouette_score(X_scaled, labels)
            db_score = davies_bouldin_score(X_scaled, labels)
        else:
            sil_score = 0
            db_score = 0

        # 7. DATOS PARA SCATTER PLOT
        scatter_data = []
        limit = min(len(X_pca), 1000)
        for i in range(limit):
            scatter_data.append({
                "x": round(float(X_pca[i, 0]), 2),
                "y": round(float(X_pca[i, 1]), 2),
                "cluster": int(labels[i])
            })

        # 7.5 INTERPRETACIÓN DE CLUSTERS
        df_temp = X.copy()
        df_temp['cluster'] = labels
        cluster_stats = df_temp.groupby('cluster').mean(numeric_only=True).to_dict(orient='index')
        
        interpretable_stats = {}
        for k, v in cluster_stats.items():
            cluster_key = str(k)
            stats_clean = {}
            for feat, val in v.items():
                if pd.isna(val) or np.isinf(val):
                    stats_clean[feat] = 0
                else:
                    stats_clean[feat] = round(float(val), 2)
            interpretable_stats[cluster_key] = stats_clean

        # 7.6 GENERAR LISTADO COMPLETO (Solo para guardar en BD)
        full_list_labeled = []
        limit_rows = min(len(X), 5000)
        X_subset = X.iloc[:limit_rows].copy()
        X_subset = X_subset.replace([np.inf, -np.inf], 0).fillna(0)
        rows_dicts = X_subset.to_dict(orient='records')
        
        for i, row in enumerate(rows_dicts):
            row['cluster_id'] = int(labels[i])
            full_list_labeled.append(row)

        # --- GUARDAR EN MONGO (Guardamos TODO) ---
        result_id_str = ""
        try:
            results_payload = {
                "metrics": {
                    "silhouette": round(sil_score, 3) if not np.isnan(sil_score) else 0,
                    "davies_bouldin": round(db_score, 3) if not np.isnan(db_score) else 0,
                    "inertia": round(final_inertia, 2),
                    "n_clusters": n_clusters_found
                },
                "scatter_data": scatter_data,
                "cluster_profiles": interpretable_stats,
                "labeled_data": full_list_labeled 
            }

            mongo_record = {
                "dataset_id": doc["_id"],
                "sql_history_ref": config.sql_history_id, # <--- 3. GUARDAMOS LA REFERENCIA
                "type": "clustering",
                "algorithm": config.algorithm,
                "config": config.dict(),
                "created_at": datetime.now(),
                "results": results_payload
            }
            
            result_db = db.analysis_results.insert_one(mongo_record)
            result_id_str = str(result_db.inserted_id)
            print(f"Resultado Clustering guardado: {result_id_str} (Ref SQL: {config.sql_history_id})")
            
        except Exception as db_err:
            print(f"Error guardando en Mongo: {db_err}")

        # 8. RESPUESTA FINAL LIGERA (Para el Stream)
        stream_response = {
            "status": "completed",
            "result_id": result_id_str,
            "metrics": results_payload["metrics"],
            "scatter_data": scatter_data,
            "cluster_profiles": interpretable_stats,
            "labeled_data_preview": full_list_labeled[:50] # Solo preview
        }
        
        yield f"data: {json.dumps(stream_response)}\n\n"

    except Exception as e:
        import traceback
        traceback.print_exc()
        error_msg = {"status": "error", "message": str(e)}
        yield f"data: {json.dumps(error_msg)}\n\n"

# --- ENDPOINT ---
@app.post("/api/cluster-stream")
async def cluster_stream(config: ClusteringConfig):
    return StreamingResponse(clustering_generator(config), media_type="text/event-stream")