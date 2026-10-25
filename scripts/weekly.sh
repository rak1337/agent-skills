#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if git remote get-url origin >/dev/null 2>&1; then
  git pull --ff-only
fi

pnpm install
pnpm catalog:build

set +e
./bin/agent-skills refresh --check
refresh_status=$?
set -e

pnpm check

echo ""
echo "Weekly check complete."
echo "Report: reports/latest.json"
echo "Read the diff before applying: ./bin/agent-skills refresh --apply"
exit "$refresh_status"
