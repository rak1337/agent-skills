#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm install
pnpm catalog:build

# Change the agent list to match the tools you use.
./bin/loadout install --profile default --agent codex,claude-code,cursor --global

echo ""
echo "Installed the Daily Driver. Check it with:"
echo "  ./bin/loadout status --global"
