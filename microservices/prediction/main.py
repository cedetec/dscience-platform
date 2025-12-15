import pandas as pd
import numpy as np
import time
import json
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

app = FastAPI()

# Configura CORS para permitir peticiones desde tu frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # En producción, cambia esto por la URL de tu frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modelo de datos que recibirás del frontend
class TrainingConfig(BaseModel):
    filename: str
    targetColumn: str  # La columna que queremos predecir
    algorithm: str
    testSize: float    # 0.2 para 80/20
    epochs: int        # Solo visual para regresión lineal

# --- FUNCIÓN GENERADORA (Aquí ocurre la magia del streaming) ---
async def training_generator(config: TrainingConfig):
    """
    Simula el proceso de entrenamiento enviando datos paso a paso
    para que el gráfico del frontend se anime.
    """
    try:
        # 1. Cargar Datos (Aquí deberías cargar tu CSV real usando config.filename)
        # Por ahora generaré datos dummy realistas para el ejemplo
        n_samples = 200
        X = np.random.rand(n_samples, 1) * 100  # Variables independientes
        noise = np.random.randn(n_samples, 1) * 5
        y = 2.5 * X + 10 + noise  # y = mx + b + ruido (Target)
        
        # Convertir a DataFrame para simular el manejo real
        df = pd.DataFrame(np.hstack([X, y]), columns=['feature', 'target'])
        
        X_data = df[['feature']]
        y_data = df['target']

        # 2. Split de datos
        X_train, X_test, y_train, y_test = train_test_split(
            X_data, y_data, test_size=config.testSize, random_state=42
        )

        # 3. Entrenamiento REAL (Linear Regression es instantáneo)
        start_time = time.time()
        model = LinearRegression()
        model.fit(X_train, y_train)
        
        # 4. Predicción y Métricas REALES
        y_pred = model.predict(X_test)
        
        r2 = r2_score(y_test, y_pred)
        mae = mean_absolute_error(y_test, y_pred)
        mse = mean_squared_error(y_test, y_pred)
        total_time = time.time() - start_time

        # 5. SIMULACIÓN DEL BUCLE DE ENTRENAMIENTO (Para el efecto visual del gráfico)
        # Generamos una curva de pérdida falsa que baja suavemente
        current_loss = 1.0
        
        for i in range(config.epochs):
            await asyncio.sleep(0.05)  # Retraso para que la UI se vea animada (50ms)
            
            # Matemáticas para simular una curva de aprendizaje descendente
            decay = np.exp(-i / (config.epochs / 3))
            noise_val = np.random.normal(0, 0.02)
            train_loss = (current_loss * decay) + 0.1 + noise_val
            val_loss = train_loss + 0.05 + np.random.normal(0, 0.01)

            # Enviar actualización de progreso
            data = {
                "status": "training",
                "epoch": i + 1,
                "train_loss": max(0, train_loss), # Evitar negativos
                "val_loss": max(0, val_loss)
            }
            yield f"data: {json.dumps(data)}\n\n"

        # 6. ENVIAR RESULTADOS FINALES
        # Preparamos los datos para el gráfico de dispersión (Scatter Plot)
        # Formato: [{x: real, y: prediccion}, ...]
        scatter_data = []
        for real, pred in zip(y_test.values.flatten(), y_pred.flatten()):
            scatter_data.append({"real": round(float(real), 2), "pred": round(float(pred), 2)})

        final_result = {
            "status": "completed",
            "metrics": {
                "r2_score": round(r2, 3),
                "mae": round(mae, 2),
                "mse": round(mse, 2),
                "time": f"{round(total_time * 1000, 2)}ms" # Tiempo real de cómputo
            },
            "scatter_data": scatter_data[:50] # Enviamos solo 50 puntos para no saturar el gráfico
        }
        
        yield f"data: {json.dumps(final_result)}\n\n"

    except Exception as e:
        error_msg = {"status": "error", "message": str(e)}
        yield f"data: {json.dumps(error_msg)}\n\n"

# Endpoint expuesto
@app.post("/api/train-stream")
async def train_model_stream(config: TrainingConfig):
    return StreamingResponse(training_generator(config), media_type="text/event-stream")
