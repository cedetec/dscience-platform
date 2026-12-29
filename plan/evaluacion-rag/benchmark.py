"""Ejecuta con app.py disponible. Emite un registro JSON por consulta a stdout."""
import argparse
import json
import sys
import time
from pathlib import Path

import app


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("questions", type=Path)
    parser.add_argument("models", nargs="+")
    parser.add_argument("--rounds", type=int, default=1)
    parser.add_argument("--start-round", type=int, default=1)
    args = parser.parse_args()
    questions = json.loads(args.questions.read_text(encoding="utf-8"))
    available = {model["name"] for model in app.chat_models()}
    if not set(args.models) <= available:
        parser.error(f"No están disponibles: {set(args.models) - available}")
    call_ollama = app.ollama
    search = app.search
    observation = {}

    def tracked_ollama(path, *values, **kwargs):
        response = call_ollama(path, *values, **kwargs)
        if path == "/api/chat":
            observation["ollama"] = {
                key: response.get(key) for key in (
                    "total_duration", "load_duration", "prompt_eval_duration", "eval_duration",
                    "prompt_eval_count", "eval_count", "done_reason"
                )
            }
            observation["raw_model_text"] = response.get("message", {}).get("content")
        return response

    def tracked_search(question):
        start = time.perf_counter()
        sources, revision = search(question)
        observation["retrieval_seconds"] = round(time.perf_counter() - start, 4)
        observation["retrieved"] = list(sources)
        return sources, revision

    app.ollama = tracked_ollama
    app.search = tracked_search

    for round_number in range(args.start_round, args.start_round + args.rounds):
        offset = (round_number - 1) % len(args.models)
        order = args.models[offset:] + args.models[:offset]
        for model in order:
            if hasattr(app, "query_vector"):
                app.query_vector.cache_clear()
            for case in questions:
                observation.clear()
                start = time.perf_counter()
                row = {"round": round_number, "case": case["id"], "question": case["question"], "expected": case["expected"], "model": model}
                try:
                    answer = app.answer({"message": case["question"], "model": model})
                    row.update(answer)
                except Exception as error:
                    row["error"] = str(error)
                row["seconds"] = round(time.perf_counter() - start, 4)
                row.update(observation)
                print(json.dumps(row, ensure_ascii=False), flush=True)
                print(f"R{round_number} {model} {case['id']} {row['seconds']}s", file=sys.stderr, flush=True)


if __name__ == "__main__":
    main()
