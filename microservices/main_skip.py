import io
import os
import pytest
from httpx import AsyncClient
from httpx import ASGITransport

from main import app  # ajusta import

@pytest.mark.asyncio
async def test_predict_missing_header():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        files = {"file": ("test.csv", b"a,b\n1,2\n", "text/csv")}
        r = await ac.post("/predict", files=files)  # sin x-model-path
        assert r.status_code in (200, 400)  # según tu implementación
        assert "error" in r.json()

@pytest.mark.asyncio
async def test_predict_model_not_found(tmp_path):
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        files = {"file": ("test.csv", b"a,b\n1,2\n", "text/csv")}
        headers = {"x-model-path": str(tmp_path / "noexiste.joblib")}
        r = await ac.post("/predict", files=files, headers=headers)
        assert r.status_code == 200
        assert r.json().get("error") is not None