#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm install
pnpm catalog:build

# Change the agent list to match the tools you use.
./bin/agent-skills install --profile default --agent all --global

echo ""
echo "Installed the default pack. Check it with:"
echo "  ./bin/agent-skills status --global"
