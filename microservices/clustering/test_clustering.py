import json
from fastapi.testclient import TestClient
import clustering.main as svc

client = TestClient(svc.app)

def _resolve_ref(openapi: dict, schema: dict) -> dict:
    if "$ref" not in schema:
        return schema
    ref = schema["$ref"]
    name = ref.split("/")[-1]
    return openapi["components"]["schemas"][name]

def _pick_req_schema(openapi: dict, path: str, method: str = "post") -> dict | None:
    p = openapi["paths"].get(path, {})
    m = p.get(method, {})
    rb = m.get("requestBody", {}).get("content", {}).get("application/json", {}).get("schema")
    if not rb:
        return None
    schema = _resolve_ref(openapi, rb)
    if "allOf" in schema:
        merged = {"type": "object", "properties": {}, "required": []}
        for item in schema["allOf"]:
            s = _resolve_ref(openapi, item)
            merged["properties"].update(s.get("properties", {}))
            merged["required"] += s.get("required", [])
        merged["required"] = list(dict.fromkeys(merged["required"]))
        return merged
    return schema

def _sample_value(s: dict):
    t = s.get("type")
    if "enum" in s:
        return s["enum"][0]
    if t == "string":
        return "x"
    if t == "integer":
        return 2
    if t == "number":
        return 0.1
    if t == "boolean":
        return True
    if t == "array":
        return []
    if t == "object":
        return {}
    return None

def build_payload(path: str, overrides: dict | None = None) -> dict:
    openapi = svc.app.openapi()
    schema = _pick_req_schema(openapi, path, "post")
    if not schema:
        return overrides or {}
    props = schema.get("properties", {})
    required = schema.get("required", [])
    payload = {k: _sample_value(props.get(k, {})) for k in required}
    if overrides:
        payload.update(overrides)
    return payload

def test_cluster_rechaza_payload_vacio_422():
    r = client.post("/api/cluster-stream", json={})
    assert r.status_code == 422

def test_cluster_stream_responde_sse_con_payload_valido():
    payload = build_payload("/api/cluster-stream", overrides={
        "datasetId": "no-existe",
        "n_clusters": 3
    })
    r = client.post("/api/cluster-stream", json=payload)
    assert r.status_code == 200
    assert "text/event-stream" in r.headers.get("content-type", "")
    assert "data:" in r.text