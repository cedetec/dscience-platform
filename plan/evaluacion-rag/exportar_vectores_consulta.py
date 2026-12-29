"""Precalcula una sola vez los vectores de consulta para el ensayo de motores."""
import json
from pathlib import Path
import sys

from app import embed

rows = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
rows_with_vectors = []
for offset in range(0, len(rows), 12):
    batch = rows[offset:offset + 12]
    vectors = embed(["task: search result | query: " + row["question"] for row in batch])
    rows_with_vectors.extend({**row, "vector": vector.tolist()} for row, vector in zip(batch, vectors))
print(json.dumps(rows_with_vectors, ensure_ascii=False))
