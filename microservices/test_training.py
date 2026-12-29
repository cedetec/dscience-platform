import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import training as t

CASES = {
    "classification": dict(rf=dict(n_estimators=15, max_depth=None), svm=dict(C=1, kernel="rbf"),
                           knn=dict(n_neighbors=3), lr=dict(max_iter=100, C=1)),
    "prediction": dict(rf=dict(n_estimators=15), ridge=dict(alpha=1), lr={}),
    "clustering": dict(kmeans=dict(clustersK=3, maxIter=100), gmm=dict(clustersK=3, maxIter=100),
                       dbscan=dict(eps=0.55, minSamples=5)),
}


class Evaluations(unittest.TestCase):
    def test_save_same_evaluation(self):
        with tempfile.TemporaryDirectory() as folder, patch.multiple(
            t, db=Mock(), PENDING=Path(folder)/"pending", MODELS=Path(folder)/"models"
        ):
            rng = t.np.random.default_rng(15)
            X = rng.normal(size=(320, 3))
            y = X[:, 0] + X[:, 1] + rng.normal(size=320) * .5
            for task, algorithms in CASES.items():
                for algo, config in algorithms.items():
                    with self.subTest(task=task, algorithm=algo):
                        doc = dict(features_data=X.tolist(), feature_names=["Distancia", "Velocidad", "Carga"],
                                   config_name="Entregas")
                        if task == "classification":
                            doc.update(target_data=(y > 0).astype(int), target_mapping={"A tiempo": 0, "Con retraso": 1})
                        elif task == "prediction":
                            doc.update(target_data=y)
                        t.db.processed_data.find_one.return_value = doc
                        req = t.Run(owner_id="7", datasetId="abc", algorithm=algo, config=config,
                                    targetColumn="Objetivo" if task != "clustering" else None)
                        events = [json.loads(line[6:]) for line in t.stream(task, req)]
                        result = events[-1]
                        self.assertEqual(result["status"], "completed", result.get("message"))
                        if os.getenv("EXPORT_EVALUATIONS") and algo in ("rf", "kmeans"):
                            Path("/tmp", task+".json").write_text(json.dumps(result))
                        m = result["metrics"]
                        save = t.Save(owner_id="7", datasetId="abc", config=result["config"],
                                      training_id=result["training_id"])
                        with patch.object(t.db.processed_data, "find_one", side_effect=AssertionError):
                            saved = t.save(task, save)
                        self.assertTrue(saved["ok"])
                        for key in ("metrics", "duration_sec", "dataset_summary"):
                            self.assertEqual(result[key], saved[key])
                        model = t.joblib.load(saved["modelo_uri"])
                        if task == "clustering":
                            predicted = (
                                model["model"].labels_ if algo == "dbscan" else
                                model["model"].predict(model["scaler"].transform(t.pd.DataFrame(X, columns=doc["feature_names"]))))
                            self.assertEqual(predicted.tolist(), result["assignments"])
                            self.assertEqual(sum(m["group_sizes"].values()) + m.get("n_noise", 0), len(X))
                        else:
                            labels = doc["target_data"]
                            train, test, _, actual = t.train_test_split(X, labels, test_size=.2, random_state=42,
                                stratify=labels if task == "classification" else None)
                            t.np.testing.assert_allclose(model["scaler"].mean_, train.mean(axis=0))
                            pred = model["model"].predict(model["scaler"].transform(t.pd.DataFrame(test, columns=doc["feature_names"])))
                            if task == "classification":
                                self.assertEqual(m["confusion_matrix"]["matrix"], t.scores.confusion_matrix(actual, pred).tolist())
                                self.assertAlmostEqual(m["f1_macro"], t.scores.f1_score(actual, pred, average="macro"))
                            else:
                                self.assertAlmostEqual(m["mae"], abs(actual-pred).mean())
                                self.assertAlmostEqual(m["r2_score"], t.scores.r2_score(actual, pred))
                        save.owner_id = "8"
                        self.assertFalse(t.save(task, save)["ok"])
                        save.owner_id = "7"
                        save.config = {}
                        self.assertFalse(t.save(task, save)["ok"])
                        save.config = result["config"]
                        os.utime(t.PENDING/(save.training_id+".joblib"), (0, 0))
                        self.assertFalse(t.save(task, save)["ok"])


if __name__ == "__main__":
    t.db.client.close()
    unittest.main()
