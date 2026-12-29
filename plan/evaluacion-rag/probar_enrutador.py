"""Contrasta la regla previa con el enrutamiento Gemma, sobre Chroma."""
import json
from pathlib import Path
import sys
import time

import app


def run(cases, domains, rounds):
    app.rebuild()
    for round_number in range(1, rounds + 1):
        for index, case in enumerate(cases):
            first = app.answer({"model": app.DEFAULT_MODEL, "message": case["first"]}, routing="rule")
            payload = {
                "model": app.DEFAULT_MODEL,
                "message": case["follow"],
                "previous_question": case["first"],
                "previous_ids": [source["id"] for source in first["sources"]],
                "index_revision": first["index_revision"],
            }
            result = {"round": round_number, "case": case, "first_sources": payload["previous_ids"]}
            order = ("rule", "gemma") if (round_number + index) % 2 else ("gemma", "rule")
            for strategy in order:
                app.query_vector.cache_clear()
                start = time.perf_counter()
                reply = app.answer(payload, routing=strategy)
                result[strategy] = {**reply, "seconds": round(time.perf_counter() - start, 4)}
            print(json.dumps(result, ensure_ascii=False), flush=True)

    for case in domains:
        start = time.perf_counter()
        answer = app.answer({"model": app.DEFAULT_MODEL, "message": case["question"]}, routing="gemma")
        print(json.dumps({"domain": case, "gemma": {**answer, "seconds": round(time.perf_counter() - start, 4)}},
                         ensure_ascii=False), flush=True)


if __name__ == "__main__":
    run(*(json.loads(Path(arg).read_text(encoding="utf-8")) for arg in sys.argv[1:3]), int(sys.argv[3]))
