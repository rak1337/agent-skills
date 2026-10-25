import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { extname, join } from "node:path";
import type { SkillFile } from "./types.js";
import { listFiles } from "./registry.js";

export function treeHash(dir: string, files = listFiles(dir)): string {
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(file);
    hash.update("\0");
    hash.update(readFileSync(join(dir, file)));
    hash.update("\0");
  }
  return hash.digest("hex");
}

export function describeFiles(dir: string, files = listFiles(dir)): SkillFile[] {
  return files.map((file) => {
    const bytes = readFileSync(join(dir, file)).byteLength;
    const ext = extname(file).toLowerCase();
    let kind: SkillFile["kind"] = "asset";
    if (ext === ".md" || ext === ".mdx") kind = "markdown";
    else if (
      [
        ".sh",
        ".bash",
        ".zsh",
        ".js",
        ".mjs",
        ".cjs",
        ".ts",
        ".tsx",
        ".jsx",
        ".py",
        ".rb",
        ".go",
        ".rs",
        ".swift",
      ].includes(ext)
    ) {
      kind = "code";
    } else if ([".json", ".jsonc", ".yaml", ".yml", ".toml", ".txt", ".csv"].includes(ext)) {
      kind = "data";
    }
    return { path: file, bytes, kind };
  });
}
