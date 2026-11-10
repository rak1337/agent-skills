import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { diffTrees, findSkillFolders, seedReport } from "../refresh";

const dirs: string[] = [];

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "foundry-diff-"));
  dirs.push(dir);
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("diffTrees", () => {
  it("reports added, modified, and removed files", () => {
    const before = fixture({
      "SKILL.md": "old",
      "scripts/run.sh": "echo old",
      "references/gone.md": "gone",
    });
    const after = fixture({
      "SKILL.md": "new",
      "scripts/run.sh": "echo old",
      "references/added.md": "added",
    });
    const diff = diffTrees(before, after);
    expect(diff).toEqual([
      { path: "references/added.md", change: "added" },
      { path: "references/gone.md", change: "removed" },
      { path: "SKILL.md", change: "modified" },
    ]);
  });

  it("returns an empty diff for identical trees", () => {
    const before = fixture({ "SKILL.md": "same" });
    const after = fixture({ "SKILL.md": "same" });
    expect(diffTrees(before, after)).toEqual([]);
  });
});

describe("findSkillFolders", () => {
  it("lists folders with a SKILL.md and skips dependencies", () => {
    const root = fixture({
      "skills/a/SKILL.md": "a",
      "skills/a/references/x.md": "x",
      "tools/b/SKILL.md": "b",
      "node_modules/c/SKILL.md": "c",
      "README.md": "readme",
    });
    expect(findSkillFolders(root)).toEqual(["skills/a", "tools/b"]);
  });
});

describe("seedReport", () => {
  it("includes every source with a pinned state", () => {
    const report = seedReport();
    expect(report.mode).toBe("seed");
    expect(report.sources.length).toBeGreaterThan(10);
    expect(report.sources.every((source) => source.status === "pinned")).toBe(true);
    expect(report.summary.checked).toBe(0);
    expect(report.notes[0]).toContain("pinned");
  });
});
