"""One fit per run. Gunicorn workers share pending evaluations within a service."""
import json
import logging
import os
import re
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd
from bson import ObjectId
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pymongo import MongoClient
from sklearn import metrics as scores
from sklearn.cluster import DBSCAN, KMeans
from sklearn.decomposition import PCA
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LinearRegression, LogisticRegression, Ridge
from sklearn.mixture import GaussianMixture
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.svm import SVC

db = MongoClient(os.getenv("MONGO_URI", "mongodb://mongo:27017"))["dscience_db"]
MODELS = Path(os.getenv("MODELS_DIR", "./models_storage"))
PENDING = Path("/tmp/dscience-training")
TTL = 3600
SEED = 42


class Run(BaseModel):
    owner_id: str
    datasetId: str
    algorithm: str
    config: dict
    targetColumn: Optional[str] = None
    testSize: float = 0.2


class Save(BaseModel):
    owner_id: str
    datasetId: str
    config: dict
    training_id: str
    cluster_names: Optional[dict] = None


class InvalidRun(ValueError):
    pass


def sample(n, limit):
    return np.random.default_rng(SEED).choice(n, min(n, limit), replace=False)


def supervised(task, doc, X, artifact, cfg):
    classification = task == "classification"
    if doc.get("target_data") is None or not cfg.get("targetColumn") or (
        doc.get("target_name") and doc["target_name"] != cfg["targetColumn"]
    ):
        raise InvalidRun("Revisa la columna objetivo en Preprocesamiento.")
    y = np.asarray(doc["target_data"])
    if classification:
        mapping = {v: k for k, v in (doc.get("target_mapping") or {}).items()}
        encoder = LabelEncoder()
        y = encoder.fit_transform([str(mapping.get(v, v)) for v in y])
        if len(encoder.classes_) < 2 or np.bincount(y).min() < 2:
            raise InvalidRun("Necesitas al menos dos clases con dos o más filas en cada una.")
        artifact["label_encoder"] = encoder
    elif doc.get("target_mapping"):
        raise InvalidRun("Para predecir valores numéricos, elige un objetivo numérico sin codificación de categorías.")
    try:
        train, test, yt, actual = train_test_split(
            X, y, test_size=cfg["testSize"], random_state=SEED,
            stratify=y if classification else None)
    except ValueError as exc:
        raise InvalidRun("Ajusta la división de datos. Reserva suficientes filas para entrenar y evaluar cada grupo.") from exc
    scaler = artifact["scaler"]
    train = scaler.fit_transform(train)
    test = scaler.transform(test)
    algo = cfg["algorithm"]
    if algo == "rf":
        forest = RandomForestClassifier if classification else RandomForestRegressor
        model = forest(n_estimators=cfg["n_estimators"], max_depth=cfg.get("max_depth"), random_state=SEED)
    elif classification and algo == "svm":
        model = SVC(C=cfg["C"], kernel=cfg["kernel"], probability=True, random_state=SEED)
    elif classification and algo == "knn":
        if cfg["n_neighbors"] > len(train):
            raise InvalidRun(f"Elegiste {cfg['n_neighbors']} vecinos. Reduce el valor a {len(train)} o menos, o agrega filas de entrenamiento.")
        model = KNeighborsClassifier(n_neighbors=cfg["n_neighbors"])
    elif algo == "lr":
        model = LogisticRegression(C=cfg["C"], max_iter=cfg["max_iter"]) if classification else LinearRegression()
    elif not classification and algo == "ridge":
        model = Ridge(alpha=cfg["alpha"])
    else:
        raise InvalidRun("Selecciona un algoritmo compatible con el tipo de modelo.")
    artifact["model"] = model.fit(train, yt)
    pred = model.predict(test)
    metrics = dict(n_train=len(train), n_test=len(test), test_size=cfg["testSize"])
    if classification:
        labels = encoder.classes_.tolist()
        ids = np.arange(len(labels))
        p, r, f, _ = scores.precision_recall_fscore_support(
            actual, pred, labels=ids, average="macro", zero_division=0)
        metrics.update(accuracy=scores.accuracy_score(actual, pred), precision_macro=p,
                       recall_macro=r, f1_macro=f, n_classes=len(labels),
                       confusion_matrix=dict(labels=labels, matrix=scores.confusion_matrix(
                           actual, pred, labels=ids).tolist()))
        if hasattr(model, "feature_importances_"):
            metrics["feature_importance"] = dict(zip(X.columns, model.feature_importances_.tolist()))
    else:
        error = pred - actual
        metrics.update(mae=scores.mean_absolute_error(actual, pred),
                       mse=scores.mean_squared_error(actual, pred), bias=error.mean(),
                       r2_score=scores.r2_score(actual, pred) if len(test) > 1 and np.ptp(actual) else None)
        metrics["scatter_data"] = [dict(real=float(actual[i]), pred=float(pred[i])) for i in sample(len(test), 200)]
        counts, edges = np.histogram(abs(error), bins=5, range=(0, float(abs(error).max()) or 1))
        metrics["errors"] = dict(counts=counts.tolist(), edges=edges.tolist())
    return metrics, {}


def clustering(X, artifact, cfg):
    data = artifact["scaler"].fit_transform(X)
    algo = cfg["algorithm"]
    if algo == "kmeans":
        model = KMeans(n_clusters=cfg["clustersK"], max_iter=cfg["maxIter"], n_init=10, random_state=SEED)
    elif algo == "gmm":
        model = GaussianMixture(n_components=cfg["clustersK"], max_iter=cfg["maxIter"], random_state=SEED)
    elif algo == "dbscan":
        model = DBSCAN(eps=cfg["eps"], min_samples=cfg["minSamples"])
    else:
        raise InvalidRun("Selecciona un algoritmo de agrupamiento.")
    labels = model.fit_predict(data)
    artifact["model"] = model
    keep = labels != -1
    groups, counts = np.unique(labels[keep], return_counts=True)
    k = len(groups)
    metrics = dict(n_clusters=k, group_sizes=dict(zip(map(str, groups), counts.tolist())),
                   silhouette=None, davies_bouldin=None, calinski_harabasz=None)
    if algo == "dbscan":
        artifact.update(X_train_dbscan=data, y_train_dbscan=labels)
        metrics.update(n_noise=int((~keep).sum()), noise_ratio=float((~keep).mean()))
    elif algo == "gmm":
        metrics.update(bic=model.bic(data), aic=model.aic(data))
    else:
        metrics.update(inertia=model.inertia_)
    if 1 < k < keep.sum():
        points, ids = data[keep], labels[keep]
        idx = sample(len(ids), 5000)
        if 1 < len(np.unique(ids[idx])) < len(idx):
            metrics.update(silhouette=scores.silhouette_score(points[idx], ids[idx]), silhouette_n=len(idx))
        metrics.update(davies_bouldin=scores.davies_bouldin_score(points, ids),
                       calinski_harabasz=scores.calinski_harabasz_score(points, ids))
    coords = PCA(n_components=min(2, X.shape[1]), random_state=SEED).fit_transform(data)
    metrics["scatter_data"] = [dict(x=float(coords[i, 0]), y=float(coords[i, 1]) if coords.shape[1] > 1 else 0,
                                    cluster=int(labels[i])) for i in sample(len(labels), 1000)]
    profiles = X.groupby(labels).mean().round(3).to_dict("index")
    preview = X.head(200).assign(cluster_id=labels[:200]).to_dict("records")
    return metrics, dict(assignments=labels.tolist(), cluster_profiles=profiles, labeled_data_preview=preview)


def cleanup():
    PENDING.mkdir(mode=0o700, exist_ok=True)
    for path in PENDING.glob("*.joblib"):
        try:
            if time.time() - path.stat().st_mtime > TTL:
                path.unlink()
        except FileNotFoundError:
            pass


def event(status, message="", **data):
    return "data: " + json.dumps(dict(status=status, message=message, **data), allow_nan=False) + "\n\n"


def stream(task, req):
    try:
        cleanup()
        yield event("training", "Preparando los datos")
        query = {"_id": ObjectId(req.datasetId)} if ObjectId.is_valid(req.datasetId) else {"config_name": req.datasetId}
        doc = db.processed_data.find_one(query)
        if not doc:
            raise InvalidRun("No se encontró el conjunto de datos. Actualiza la lista.")
        X = pd.DataFrame(doc["features_data"], columns=doc["feature_names"]).fillna(0)
        if req.targetColumn:
            X = X.drop(columns=[req.targetColumn], errors="ignore")
        if X.empty or len(X) < 2:
            raise InvalidRun("Selecciona al menos una variable y dos filas.")
        cfg = dict(req.config, algorithm=req.algorithm)
        artifact = dict(type=task, algorithm=req.algorithm, feature_names=list(X.columns),
                        mappings=doc.get("mappings") or {}, scaler=StandardScaler())
        summary = dict(dataset_name=doc.get("config_name") or req.datasetId,
                       n_rows=len(X), n_features=X.shape[1], target_column=req.targetColumn)
        yield event("training", "Ajustando el modelo y calculando las métricas")
        start = time.perf_counter()
        if task == "clustering":
            metrics, extra = clustering(X, artifact, cfg)
        else:
            cfg.update(testSize=req.testSize, targetColumn=req.targetColumn)
            metrics, extra = supervised(task, doc, X, artifact, cfg)
        duration = time.perf_counter() - start
        key = uuid.uuid4().hex
        result = dict(metrics=metrics, dataset_summary=summary, duration_sec=duration)
        response = event("completed", training_id=key, config=cfg, **result, **extra)
        joblib.dump(dict(owner=req.owner_id, dataset=req.datasetId, config=cfg,
                         artifact=artifact, result=result), PENDING / (key + ".joblib"))
        yield response
    except InvalidRun as exc:
        yield event("error", str(exc))
    except (KeyError, ValueError, TypeError):
        logging.exception("Invalid training data")
        yield event("error", "Revisa los parámetros del algoritmo y la cantidad de filas disponibles.")
    except Exception:
        logging.exception("Training failed")
        yield event("error", "No se completó el entrenamiento. Reintenta y, si persiste, contacta al administrador.")


def save(task, req):
    cleanup()
    if not re.fullmatch("[a-f0-9]{32}", req.training_id):
        return dict(ok=False, error="Identificador de entrenamiento inválido.")
    try:
        run = joblib.load(PENDING / (req.training_id + ".joblib"))
    except FileNotFoundError:
        return dict(ok=False, error="La evaluación venció o ya no está disponible. Vuelve a entrenar.")
    artifact = run["artifact"]
    if (run["owner"], run["dataset"], run["config"], artifact["type"]) != (
            req.owner_id, req.datasetId, req.config, task):
        return dict(ok=False, error="La sesión, los datos o los parámetros cambiaron. Vuelve a entrenar.")
    if task == "clustering":
        artifact["cluster_names"] = req.cluster_names or {}
    result = run["result"]
    MODELS.mkdir(parents=True, exist_ok=True)
    path = MODELS / f"{task}_{uuid.uuid4().hex}.joblib"
    try:
        joblib.dump(artifact, path)
        metadata = dict(type="model_metadata_" + task, dataset_source_id=req.datasetId,
                        dataset_name=result["dataset_summary"]["dataset_name"], parameters=req.config,
                        algorithm=artifact["algorithm"], created_at=datetime.now(timezone.utc), **result)
        if task == "clustering":
            metadata["cluster_mapping"] = artifact["cluster_names"]
        if task == "classification":
            metadata["classes"] = artifact["label_encoder"].classes_.tolist()
        ref = db.model_metadata.insert_one(metadata).inserted_id
    except Exception:
        path.unlink(missing_ok=True)
        logging.exception("Save failed")
        return dict(ok=False, error="No se pudo guardar la versión. Intenta de nuevo.")
    return dict(ok=True, modelo_uri=str(path), mongo_ref=str(ref), **result)


def create_app(task, endpoint):
    app = FastAPI()

    @app.post(endpoint)
    def train(req: Run):
        return StreamingResponse(stream(task, req), media_type="text/event-stream")

    @app.post("/save_model")
    def save_model(req: Save):
        return save(task, req)

    return app
