import os
import json
import pytest
import mongomock
from fastapi.testclient import TestClient

from prediction.main import app
import training as svc

client = TestClient(app)

@pytest.fixture(autouse=True)
def _isolation(monkeypatch, tmp_path):

    mdb = mongomock.MongoClient().dscience_db
    monkeypatch.setattr(svc, "db", mdb)

    monkeypatch.setattr(svc, "MODELS", tmp_path / "models")
    os.makedirs(svc.MODELS, exist_ok=True)

    return mdb

def _first_sse_data_text(resp):
    for line in resp.iter_lines():
        if line and line.startswith("data:"):
            return line
    return ""

def test_train_stream_dataset_not_found():
    payload = {
        "datasetId": "no-existe",
        "owner_id": "7",
        "targetColumn": "y",
        "algorithm": "linear",
        "testSize": 0.2,
        "config": {}
    }

    with client.stream("POST", "/api/train-stream", json=payload) as r:
        assert r.status_code == 200
        assert "text/event-stream" in r.headers.get("content-type", "")
        first = _first_sse_data_text(r)
        assert "status" in first

def test_save_model_dataset_not_found():
    payload = {
        "datasetId": "no-existe",
        "owner_id": "7",
        "training_id": "a" * 32,
        "config": {"targetColumn": "y", "algorithm": "linear"}
    }
    r = client.post("/save_model", json=payload)
    assert r.status_code == 200
    assert r.json().get("ok") is False
