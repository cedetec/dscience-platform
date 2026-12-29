FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && pip install --no-cache-dir -r requirements.txt
COPY app.py index_store.py .
EXPOSE 8011
CMD ["python", "-u", "app.py"]
