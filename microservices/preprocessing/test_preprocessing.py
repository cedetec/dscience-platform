import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch
import mongomock
from bson import ObjectId
from main import app # Asegúrate de que tu archivo principal se llame main.py

client = TestClient(app)

# --- DATOS DE PRUEBA ---
# Simulamos un Dataset ID válido
MOCK_DATASET_ID = ObjectId()

# Simulamos los datos "hijos" que devolvería db.raw_data.find()
MOCK_RAW_DATA = [
    {"Name": "Juan", "Age": 25, "Gender": "Male", "Diagnosis": "Flu", "dataset_id": MOCK_DATASET_ID},
    {"Name": "Ana", "Age": 30, "Gender": "Female", "Diagnosis": "Cold", "dataset_id": MOCK_DATASET_ID},
    {"Name": "Pedro", "Age": 22, "Gender": "Male", "Diagnosis": "Flu", "dataset_id": MOCK_DATASET_ID}
]

# --- FIXTURE PARA MOCK DB ---
@pytest.fixture
def mock_db():
    """Crea una base de datos falsa y la puebla con datos de prueba"""
    with patch("main.client", new=mongomock.MongoClient()) as mock_client:
        db = mock_client.dscience_db
        # Insertamos los datos falsos en la colección simulada
        db.raw_data.insert_many(MOCK_RAW_DATA)
        
        # Patch a la variable global 'db' en main.py
        with patch("main.db", new=db):
            yield db

# --- TESTS ---

def test_process_success(mock_db):
    """Prueba el flujo feliz: Vectorización correcta y guardado"""
    payload = {
        "dataset_id": str(MOCK_DATASET_ID),
        "config_name": "Test Config",
        "drop_columns": ["Name"],
        "target_column": "Diagnosis"
    }

    response = client.post("/process", json=payload)
    
    assert response.status_code == 200
    res = response.json()
    
    assert res["ok"] is True
    assert "processed_id" in res
    assert res["rows_count"] == 3
    
    # Verificar que se guardó en la colección de resultados (processed_data)
    processed_doc = mock_db.processed_data.find_one()
    assert processed_doc is not None
    assert processed_doc["config_name"] == "Test Config"
    # Verificar que "Name" desapareció de las columnas
    assert "Name" not in processed_doc["feature_names"]
    # Verificar que "Age" y "Gender" siguen ahí
    assert "Age" in processed_doc["feature_names"]

def test_process_not_found(mock_db):
    """Prueba error 404 si el ID no tiene datos asociados"""
    random_id = str(ObjectId()) # Un ID nuevo que no existe en raw_data
    
    payload = {
        "dataset_id": random_id,
        "config_name": "Fail Config"
    }

    response = client.post("/process", json=payload)
    
    assert response.status_code == 404
    assert "No se encontraron datos" in response.json()["detail"]

def test_process_invalid_target(mock_db):
    """Prueba error si pedimos predecir una columna que no existe"""
    payload = {
        "dataset_id": str(MOCK_DATASET_ID),
        "config_name": "Bad Target",
        "target_column": "ColumnaFantasma" # No existe en MOCK_RAW_DATA
    }

    response = client.post("/process", json=payload)
    
    assert response.status_code == 400
    assert "Target 'ColumnaFantasma' no existe" in response.json()["detail"]