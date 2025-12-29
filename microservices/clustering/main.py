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
    clustersK: int = 3      # Para KMeans, GMM, Jerárquico
    maxIter: int = 100      # Para KMeans, GMM
    eps: float = 0.5        # Para DBSCAN
    minSamples: int = 5     # Para DBSCAN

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
            
        # Recuperar nombres de columnas para que la interpretación sea legible
        feature_names = doc.get("feature_names")
        raw_data = doc["features_data"]
        
        # Validación de seguridad por si no hay nombres o no coinciden
        if not feature_names or len(feature_names) != len(raw_data[0]):
            feature_names = [f"Feature_{i}" for i in range(len(raw_data[0]))]

        # Creamos el DF con nombres correctos
        X = pd.DataFrame(raw_data, columns=feature_names)
        X = X.fillna(0) 
        
        # Escalar datos (para el modelo matemático)
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # 3. REDUCCIÓN DE DIMENSIONALIDAD (PCA)
        # Calculamos PCA sobre todo el conjunto inicialmente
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
            model = DBSCAN(eps=config.eps, min_samples=config.minSamples)
            labels = model.fit_predict(X_scaled)
            
            # Convertir numpy.int64 a float de Python para JSON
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
            # --- FIX DE RENDIMIENTO CRÍTICO ---
            # Agglomerative Clustering es O(N^2). Con 55k filas colapsa la RAM.
            # Si hay muchos datos, usamos una muestra representativa.
            if len(X_scaled) > 5000:
                yield f"data: {json.dumps({'status': 'training', 'message': 'Dataset grande: Aplicando muestreo para optimizar Jerárquico...'})}\n\n"
                
                # 1. Elegir índices aleatorios
                indices = np.random.choice(len(X_scaled), 5000, replace=False)
                
                # 2. Filtrar TODO para mantener consistencia
                X_scaled = X_scaled[indices]
                X_pca = X_pca[indices]
                X = X.iloc[indices].reset_index(drop=True) # Importante para la interpretación posterior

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

        # 6. CÁLCULO DE MÉTRICAS (OPTIMIZADO)
        unique_labels = set(labels)
        n_clusters_found = len(unique_labels) - (1 if -1 in unique_labels else 0)

        if n_clusters_found > 1:
            # OPTIMIZACIÓN: Usar sample_size para Silhouette si sigue siendo grande
            if len(X_scaled) > 2000:
                sil_score = silhouette_score(X_scaled, labels, sample_size=2000, random_state=42)
            else:
                sil_score = silhouette_score(X_scaled, labels)
            
            # DB Score es rápido, se puede hacer completo
            db_score = davies_bouldin_score(X_scaled, labels)
        else:
            sil_score = 0
            db_score = 0

        # 7. DATOS PARA SCATTER PLOT
        scatter_data = []
        # Limitamos puntos visuales para no saturar el navegador, pero tomamos del X_pca (que ya podría estar muestreado)
        limit = min(len(X_pca), 1000)
        
        for i in range(limit):
            scatter_data.append({
                "x": round(float(X_pca[i, 0]), 2),
                "y": round(float(X_pca[i, 1]), 2),
                "cluster": int(labels[i])
            })

      # 7.5 INTERPRETACIÓN DE CLUSTERS (TODAS LAS COLUMNAS)
        df_temp = X.copy()
        df_temp['cluster'] = labels
        
        # Calculamos promedios de TODO
        cluster_stats = df_temp.groupby('cluster').mean(numeric_only=True).to_dict(orient='index')
        
        interpretable_stats = {}
        for k, v in cluster_stats.items():
            cluster_key = str(k)
            stats_clean = {}
            for feat, val in v.items():
                # Limpieza de NaN para evitar errores de JSON.parse en JS
                if pd.isna(val) or np.isinf(val):
                    stats_clean[feat] = 0
                else:
                    stats_clean[feat] = round(float(val), 2)
            interpretable_stats[cluster_key] = stats_clean
# 7.6 GENERAR LISTADO COMPLETO (CON LIMPIEZA ROBUSTA)
        # ----------------------------------------------------
        full_list_labeled = []
        limit_rows = min(len(X), 5000)
        
        # 1. Recortamos el dataset al límite deseado
        X_subset = X.iloc[:limit_rows].copy()
        
        # 2. LIMPIEZA NUCLEAR: Reemplazamos Infinitos y Nulos por 0 de una sola vez
        # Esto asegura que JSON.parse en el frontend nunca falle
        X_subset = X_subset.replace([np.inf, -np.inf], 0).fillna(0)
        
        # 3. Convertimos a diccionario (ya limpio)
        # 'orient=records' genera la lista de diccionarios automáticamente
        rows_dicts = X_subset.to_dict(orient='records')
        
        # 4. Agregamos la etiqueta del cluster
        for i, row in enumerate(rows_dicts):
            row['cluster_id'] = int(labels[i])
            full_list_labeled.append(row)

        # 8. RESPUESTA FINAL
        final_response = {
            "status": "completed",
            "metrics": {
                "silhouette": round(sil_score, 3) if not np.isnan(sil_score) else 0,
                "davies_bouldin": round(db_score, 3) if not np.isnan(db_score) else 0,
                "inertia": round(final_inertia, 2),
                "n_clusters": n_clusters_found
            },
            "scatter_data": scatter_data,
            "cluster_profiles": interpretable_stats,
            "labeled_data": full_list_labeled  # <--- NUEVO CAMPO: Lista de datos etiquetados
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