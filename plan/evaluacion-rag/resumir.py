"""Resume una ejecución de benchmark.py. Opcionalmente cruza la revisión humana."""
import argparse
import collections
import json
import math
import statistics
from pathlib import Path


def percentile(values, p):
    ordered = sorted(values)
    return ordered[max(0, math.ceil(p * len(ordered)) - 1)]


def summarize(path, review):
    models = collections.defaultdict(list)
    for line in path.read_text(encoding="utf-8").splitlines():
        row = json.loads(line)
        models[row["model"]].append(row)

    for model, rows in models.items():
        known = [row for row in rows if row["expected"]]
        unknown = [row for row in rows if not row["expected"]]
        success = [row for row in rows if "error" not in row]
        timings = [row["seconds"] for row in success if row.get("ollama")]
        retrieval = [row["retrieval_seconds"] for row in known if "retrieval_seconds" in row]
        def matches(row):
            return set(row["expected"]) & {source["id"] for source in row.get("sources", [])}

        def is_generated(row):
            return row.get("mode") == "generated" if "mode" in row else (
                bool(row.get("sources")) and not row.get("reply", "").startswith("Extracto del manual")
            )

        scores = [review[model][str(row.get("round", 1))][row["case"]] for row in known] if review else []
        warm = [row["seconds"] for row in success if row.get("ollama") and row["case"] != "P01"]
        first = [row["seconds"] for row in success if row["case"] == "P01"]
        print(json.dumps({
            "model": model,
            "answered": len(success), "total": len(rows), "errors": len(rows) - len(success),
            "hit_at_4": sum(bool(set(r["expected"]) & set(r.get("retrieved", []))) for r in known),
            "expected_citation": sum(bool(matches(r)) for r in known),
            "generated": sum(is_generated(r) for r in known),
            "guided": sum(r.get("mode") == "guided" for r in known),
            "answerable_abstentions": sum(r.get("reply", "").startswith("No encontré") for r in known),
            "fallback": sum(r.get("reply", "").startswith("Extracto del manual") for r in known),
            "abstained": sum(r.get("reply", "").startswith("No encontré") for r in unknown),
            "reviewed_generated_complete": sum(
                grade == "completa" and is_generated(row)
                for grade, row in zip(scores, known)
            ) if review else None,
            "warm_time_p50": round(statistics.median(warm), 3) if warm else None,
            "first_by_block": first,
            "time_p50": round(statistics.median(timings), 3) if timings else None,
            "time_p95": round(percentile(timings, .95), 3) if timings else None,
            "retrieval_p50": round(statistics.median(retrieval), 3) if retrieval else None,
            "review": dict(collections.Counter(scores)),
        }, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("results", type=Path)
    parser.add_argument("--review", type=Path)
    args = parser.parse_args()
    review = json.loads(args.review.read_text(encoding="utf-8")) if args.review else None
    summarize(args.results, review)
