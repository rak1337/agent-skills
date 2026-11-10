import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../generated/catalog.json";
import type { Catalog } from "../types";
import { expandSelection, install, remove, status } from "../install";

const catalog = catalogJson as unknown as Catalog;
const dirs: string[] = [];

function project(): string {
  const dir = mkdtempSync(join(tmpdir(), "foundry-install-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("selection", () => {
  it("pulls dependencies transitively", () => {
    const selected = expandSelection(catalog, ["improve-codebase-architecture"]);
    expect(selected.map((skill) => skill.id).sort()).toEqual([
      "codebase-design",
      "domain-modeling",
      "grilling",
      "improve-codebase-architecture",
    ]);
  });
});

describe("install", () => {
  it("symlinks a local skill from skills/", () => {
    const root = project();
    install({
      skills: ["skill-hub"],
      profile: "default",
      agent: "claude-code",
      global: false,
      project: root,
      copy: false,
      force: false,
      dryRun: false,
    });
    const link = join(root, ".claude", "skills", "skill-hub");
    expect(readFileSync(join(link, "SKILL.md"), "utf8")).toContain("name: skill-hub");
  });

  it("symlinks a skill into a project and removes only managed paths", () => {
    const root = project();
    const result = install({
      skills: ["tdd"],
      profile: "default",
      agent: "codex",
      global: false,
      project: root,
      copy: false,
      force: false,
      dryRun: false,
    });
    const link = join(root, ".agents", "skills", "tdd");
    expect(result.installed).toHaveLength(1);
    expect(existsSync(link)).toBe(true);
    expect(existsSync(join(root, ".agent-skills", "manifest.json"))).toBe(true);

    const rows = status({ global: false, project: root });
    expect(rows).toEqual([expect.objectContaining({ skill: "tdd", health: "ok" })]);

    remove({ skills: ["tdd"], global: false, project: root, force: false, dryRun: false });
    expect(existsSync(link)).toBe(false);
    const manifest = JSON.parse(
      readFileSync(join(root, ".agent-skills", "manifest.json"), "utf8"),
    ) as { installs: Record<string, unknown> };
    expect(Object.keys(manifest.installs)).toHaveLength(0);
  });

  it("does not overwrite an unmanaged path", () => {
    const root = project();
    const target = join(root, ".agents", "skills", "tdd");
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, "SKILL.md"), "custom skill");

    const result = install({
      skills: ["tdd"],
      profile: "default",
      agent: "codex",
      global: false,
      project: root,
      copy: false,
      force: false,
      dryRun: false,
    });

    expect(result.installed).toHaveLength(0);
    expect(result.skipped).toHaveLength(1);
    expect(readFileSync(join(target, "SKILL.md"), "utf8")).toBe("custom skill");
  });
});
