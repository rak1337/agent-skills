#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "src", "cli", "index.ts");
const tsx = join(root, "node_modules", ".bin", "tsx");

if (!existsSync(tsx)) {
  console.error("skill-foundry: dependencies are not installed. Run `pnpm install` first.");
  process.exit(1);
}

const result = spawnSync(tsx, [cli, ...process.argv.slice(2)], {
  stdio: "inherit",
  cwd: root,
  env: process.env,
});
process.exit(result.status ?? 1);
