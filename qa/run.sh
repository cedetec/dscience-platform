#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
image() { docker inspect --format '{{.Config.Image}}' "$1"; }
if [ -z "${QA_BACK:-}" ]; then
  QA_BACK=$(image dscience-back)
  docker run --rm "$QA_BACK" test -x node_modules/.bin/jest || QA_BACK=$(docker build -q --target test ../back)
fi
QA_PREDICTION=${QA_PREDICTION:-$(image dscience-prediction)}
QA_CLASSIFICATION=${QA_CLASSIFICATION:-$(image dscience-clasification)}
QA_CLUSTERING=${QA_CLUSTERING:-$(image dscience-clustering)}
QA_POSTGRES=${QA_POSTGRES:-$(image dscience-postgres)}
QA_MONGO=${QA_MONGO:-$(image dscience-mongo)}
QA_SECRET=$(openssl rand -hex 24)
export QA_BACK QA_PREDICTION QA_CLASSIFICATION QA_CLUSTERING QA_POSTGRES QA_MONGO QA_SECRET
compose=(docker compose -p "dsqa-$$-$RANDOM" -f compose.yml)
trap '"${compose[@]}" down -v >&2' EXIT
"${compose[@]}" up -d --pull never --wait --wait-timeout 60 >&2
"${compose[@]}" exec -T dscience-prediction python seed.py >&2
"${compose[@]}" exec -T dscience-prediction python test_training.py >&2
openssl rand -hex 20 | "${compose[@]}" exec -T back node src/db/first-admin.js qa@example.org QA >&2
"${compose[@]}" exec -T back node roundtrip.mjs
for migration in ../back/src/db/migrations/*.sql; do
  "${compose[@]}" exec -T postgres psql -U postgres -v ON_ERROR_STOP=1 < "$migration" >&2
done
"${compose[@]}" exec -T back npm test >&2
