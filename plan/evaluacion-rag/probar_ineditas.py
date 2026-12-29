"""Comparación pareada con código y manifest congelados. No modifica la plataforma."""
import hashlib
import json
from pathlib import Path
import sys
import time

import app


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    path = Path(sys.argv[1])
    rounds = int(sys.argv[2])
    strategies = sys.argv[3:] or ["rule", "gemma"]
    if len(set(strategies)) != len(strategies) or not set(strategies) <= {"rule", "gemma", "hybrid"}:
        raise ValueError("Usa estrategias distintas: rule, gemma, hybrid.")
    cases = json.loads(path.read_text(encoding="utf-8"))
    app.rebuild()
    code = Path(app.__file__)
    manifest = digest(path)
    frozen_code = digest(code)
    model_info = next(model for model in app.ollama("/api/tags")["models"] if model["name"] == app.DEFAULT_MODEL)
    for round_number in range(1, rounds + 1):
        for position, case in enumerate(cases):
            first = app.answer({"model": app.DEFAULT_MODEL, "message": case["first"]}, routing="rule") if case["first"] else {}
            first_ids = [source["id"] for source in first.get("sources", [])]
            query = {"model": app.DEFAULT_MODEL, "message": case["follow"], "previous_question": case["first"],
                     "previous_ids": first_ids, "index_revision": first.get("index_revision")}
            row = {"round": round_number, "case": case, "first_sources": first_ids, "first_reply": first.get("reply"),
                   "case_digest": manifest, "code_digest": frozen_code, "model_digest": model_info["digest"]}
            offset = (position + round_number) % len(strategies)
            for strategy in strategies[offset:] + strategies[:offset]:
                app.query_vector.cache_clear()
                start = time.perf_counter()
                try:
                    answer = app.answer(query, routing=strategy)
                except Exception as error:
                    answer = {"error": str(error), "sources": []}
                row[strategy] = {**answer, "seconds": round(time.perf_counter() - start, 4)}
            print(json.dumps(row, ensure_ascii=False), flush=True)
    assert digest(path) == manifest and digest(code) == frozen_code


if __name__ == "__main__":
    main()
