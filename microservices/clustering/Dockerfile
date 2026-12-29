FROM python:3.12-slim

WORKDIR /app

COPY clustering/requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && pip install --no-cache-dir -r requirements.txt

COPY training.py clustering/main.py ./

CMD ["gunicorn", "main:app", "--workers", "4", "--worker-class", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8007", "--timeout", "120"]