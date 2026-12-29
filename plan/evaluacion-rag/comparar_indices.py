"""Comparación densa con los mismos vectores normalizados en ambos motores."""
import argparse
from array import array
from collections import defaultdict
import json
import math
from pathlib import Path
import sqlite3
import statistics
import tempfile
import time

import chromadb
from chromadb.config import Settings


def stats(samples):
    ordered = sorted(samples)
    return {"p50_ms": round(statistics.median(ordered), 4),
            "p95_ms": round(ordered[math.ceil(len(ordered) * 0.95) - 1], 4)}


def decode(blob):
    vector = array("f")
    vector.frombytes(blob)
    return vector


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sqlite", type=Path)
    parser.add_argument("queries", type=Path)
    parser.add_argument("--rounds", type=int, default=5)
    args = parser.parse_args()
    queries = json.loads(args.queries.read_text(encoding="utf-8"))
    assert args.rounds > 0 and queries
    with sqlite3.connect(args.sqlite) as db, tempfile.TemporaryDirectory(prefix="chroma-rag-") as directory:
        rows = db.execute("SELECT id, section, vector FROM fragments ORDER BY id").fetchall()
        revision = db.execute("SELECT revision FROM metadata WHERE id=1").fetchone()[0]
        names = {str(key): section for key, section, _ in rows}
        assert all(len(row["vector"]) * 4 == len(rows[0][2]) for row in queries)

        start = time.perf_counter()
        client = chromadb.PersistentClient(path=directory, settings=Settings(anonymized_telemetry=False))
        collection = client.create_collection("dscience", configuration={"hnsw": {"space": "cosine"}})
        collection.add(ids=list(names), embeddings=[decode(blob).tolist() for _, _, blob in rows])
        chroma_build = time.perf_counter() - start

        def exact(vector):
            result = []
            for key, blob in db.execute("SELECT id, vector FROM fragments"):
                value = sum(x * y for x, y in zip(vector, decode(blob)))
                result.append((value, str(key)))
            return [key for _, key in sorted(result, reverse=True)[:4]]

        def chroma(vector):
            return collection.query(query_embeddings=[vector], n_results=4, include=[])["ids"][0]

        engines = {"sqlite_coseno_exacto": exact, "chroma_coseno_hnsw": chroma}
        timings = defaultdict(list)
        checks = []
        for engine in engines.values():
            engine(queries[0]["vector"])
        for repeat in range(args.rounds):
            order = list(engines) if repeat % 2 == 0 else list(reversed(engines))
            for item in queries:
                hits = {}
                for name in order:
                    start = time.perf_counter_ns()
                    hits[name] = engines[name](item["vector"])
                    timings[name].append((time.perf_counter_ns() - start) / 1e6)
                if repeat == 0:
                    checks.append({"id": item["id"], "expected": item["expected"],
                                   "sqlite": [names[key] for key in hits["sqlite_coseno_exacto"]],
                                   "chroma": [names[key] for key in hits["chroma_coseno_hnsw"]],
                                   "same_order": hits["sqlite_coseno_exacto"] == hits["chroma_coseno_hnsw"],
                                   "overlap": len(set(hits["sqlite_coseno_exacto"]) & set(hits["chroma_coseno_hnsw"])) / 4})
        known = [item for item in checks if item["expected"]]
        result = {
            "index_revision": revision, "vectors": len(rows), "dimensions": len(queries[0]["vector"]),
            "questions": len(queries), "rounds": args.rounds, "chroma_version": chromadb.__version__,
            "chroma_build_s": round(chroma_build, 4),
            "sqlite_bytes": args.sqlite.stat().st_size,
            "chroma_bytes": sum(file.stat().st_size for file in Path(directory).rglob("*") if file.is_file()),
            "same_order": sum(item["same_order"] for item in checks),
            "overlap_mean": statistics.mean(item["overlap"] for item in checks),
            "sqlite_hit_at_4": sum(bool(set(item["expected"]) & set(item["sqlite"])) for item in known),
            "chroma_hit_at_4": sum(bool(set(item["expected"]) & set(item["chroma"])) for item in known),
            "answerable": len(known), "timings": {name: stats(values) for name, values in timings.items()}, "cases": checks,
        }
        print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
