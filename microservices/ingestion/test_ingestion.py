import io
import pandas as pd
from fastapi.testclient import TestClient
from unittest.mock import patch
import mongomock
from ingestion.main import app # Importamos tu aplicación

# Creamos un cliente de pruebas para FastAPI
client = TestClient(app)

# Función auxiliar para crear un CSV dummy en bytes
def crear_csv_falso():
    df = pd.DataFrame({
        "Name": ["Paciente Prueba", "Paciente 2"],
        "Age": [30, 45],
        "Diagnosis": ["Healthy", "Diabetes"]
    })
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    return stream.getvalue().encode('utf-8')

# --- TEST 1: Subida Exitosa de CSV ---
# Usamos @patch para reemplazar la variable 'db' de main.py con una base de datos falsa
@patch("ingestion.main.db", new=mongomock.MongoClient().dscience_db)
def test_ingest_csv_success():
    csv_content = crear_csv_falso()
    
    # Simulamos la petición POST enviando un archivo
    response = client.post(
        "/ingest",
        files={"file": ("test_data.csv", csv_content, "text/csv")}
    )

    # 1. Verificamos que la API responda 200 OK
    assert response.status_code == 200
    
    json_response = response.json()
    
    # 2. Verificamos la estructura de la respuesta
    assert json_response["ok"] is True
    assert "mongo_id" in json_response
    assert json_response["rows"] == 2
    assert "Name" in json_response["columns"]

    print("\n✅ Test CSV Exitoso: ID devuelto ->", json_response["mongo_id"])

# --- TEST 2: Error por Formato Incorrecto ---
@patch("ingestion.main.db", new=mongomock.MongoClient().dscience_db)
def test_ingest_invalid_format():
    # Enviamos un archivo de texto plano (.txt)
    response = client.post(
        "/ingest",
        files={"file": ("notas.txt", b"Texto plano sin formato", "text/plain")}
    )

    # Debería fallar porque tu código solo acepta .csv o .xls
    assert response.status_code == 400
    assert response.json()["detail"].startswith("Formato no soportado")
    print("✅ Test Formato Inválido Exitoso")

# --- TEST 3: Archivo Excel ---
@patch("ingestion.main.db", new=mongomock.MongoClient().dscience_db)
def test_ingest_excel_success():
    # Creamos un Excel real en memoria usando Pandas
    df = pd.DataFrame({"Col1": [1, 2], "Col2": [3, 4]})
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False)
    excel_data = output.getvalue()

    response = client.post(
        "/ingest",
        files={"file": ("data.xlsx", excel_data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}
    )

    assert response.status_code == 200
    assert response.json()["ok"] is True
    print("✅ Test Excel Exitoso")