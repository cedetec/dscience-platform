FROM python:3.12-slim

WORKDIR /app

COPY clasificacion/requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && pip install --no-cache-dir -r requirements.txt

COPY training.py clasificacion/main.py ./

CMD ["gunicorn", "main:app", "--workers", "4", "--worker-class", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8008", "--timeout", "120"]