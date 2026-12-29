"""Seed only the isolated QA network."""
import numpy as np
from training import db

X = np.random.default_rng(42).normal(size=(250, 3))
for task in ("classification", "prediction", "clustering"):
    doc = dict(config_name=task, task_type=task, features_data=X.tolist(),
               feature_names=["Velocidad", "Carga", "Distancia"])
    if task != "clustering":
        y = X[:, 0] + X[:, 1] * 0.5 + X[:, 2] ** 2
        doc.update(target_name="Resultado", target_data=(y > 0).astype(int).tolist()
                   if task == "classification" else y.tolist())
    db.processed_data.insert_one(doc)
