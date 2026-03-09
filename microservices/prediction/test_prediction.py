import os
import json
import pytest
import mongomock
from fastapi.testclient import TestClient

import prediction.main as svc 

client = TestClient(svc.app)

@pytest.fixture(autouse=True)
def _isolation(monkeypatch, tmp_path):
    
    mdb = mongomock.MongoClient().dscience_db
    monkeypatch.setattr(svc, "db", mdb)

    monkeypatch.setattr(svc, "MODELS_DIR", str(tmp_path / "models"))
    os.makedirs(svc.MODELS_DIR, exist_ok=True)

    return mdb

def _first_sse_data_text(resp):
    for line in resp.iter_lines():
        if line and line.startswith("data:"):
            return line
    return ""

def test_train_stream_dataset_not_found():
    payload = {
        "datasetId": "no-existe",
        "targetColumn": "y",
        "algorithm": "linear",
        "testSize": 0.2,
        "epochs": 1
    }

    with client.stream("POST", "/api/train-stream", json=payload) as r:
        assert r.status_code == 200
        assert "text/event-stream" in r.headers.get("content-type", "")
        first = _first_sse_data_text(r)
        assert "status" in first  

def test_save_model_dataset_not_found():
    payload = {
        "datasetId": "no-existe",
        "config": {"targetColumn": "y", "algorithm": "linear"}
    }
    r = client.post("/save_model", json=payload)
    assert r.status_code == 200
    assert r.json().get("ok") is False

def test_predict_missing_model_header():
    files = {"file": ("test.csv", b"a,b\n1,2\n", "text/csv")}
    r = client.post("/predict", files=files)  
    assert r.status_code == 200
    assert "error" in r.json()