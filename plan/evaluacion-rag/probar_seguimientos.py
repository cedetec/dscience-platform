"""A/B con las mismas preguntas, Gemma y Chroma. Sin modificar conversaciones reales."""
import json
from pathlib import Path
import sys
import time

import app


def run(cases, rounds=1):
    app.rebuild()
    for round_number in range(1, rounds + 1):
        run_round(cases, round_number)


def run_round(cases, round_number):
    for index, case in enumerate(cases):
        first = app.answer({"model": app.DEFAULT_MODEL, "message": case["first"]})
        context = {"model": app.DEFAULT_MODEL, "message": case["follow"], "previous_question": case["first"]}
        previous = {"previous_ids": [source["id"] for source in first["sources"]],
                    "index_revision": first["index_revision"]}
        variants = {"adaptive": {**context, **previous}, "fresh": context}
        results = {}
        order = ("adaptive", "fresh") if (index + round_number) % 2 == 0 else ("fresh", "adaptive")
        for key in order:
            app.query_vector.cache_clear()
            start = time.perf_counter()
            result = app.answer(variants[key])
            results[key] = {**result, "seconds": round(time.perf_counter() - start, 4)}
        print(json.dumps({"round": round_number, "case": case, "first_sources": previous["previous_ids"], **results}, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    run(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")), int(sys.argv[2]) if len(sys.argv) > 2 else 1)
