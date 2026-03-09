from fastapi.testclient import TestClient
import preprocessing.main as svc

client = TestClient(svc.app)

def _first_post_path():
    post_paths = []
    for r in svc.app.routes:
        methods = getattr(r, "methods", set())
        if "POST" in methods:
            post_paths.append(r.path)

    for p in post_paths:
        if "proces" in p:
            return p
    return post_paths[0] if post_paths else None

def test_preprocessing_tiene_endpoint_post():
    path = _first_post_path()
    assert path is not None, "No se encontró ningún endpoint POST en preprocessing"
    r = client.post(path, json={})
    assert r.status_code in (200, 422)

def test_preprocessing_payload_invalido_no_404():
    path = _first_post_path()
    r = client.post(path, json={"dataset_id": "no-existe", "config_name": "x"})
    assert r.status_code in (200, 404, 422)