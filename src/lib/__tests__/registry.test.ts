import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { buildCatalog } from "../../scripts/build-catalog";
import { renderIndexJson, renderIndexMarkdown, skillPath } from "../index-doc";
import { recommend, tokenize } from "../recommend";
import { ROOT } from "../registry";

const catalog = buildCatalog();

describe("catalog", () => {
  it("contains the selected set and no duplicates", () => {
    expect(catalog.skills.length).toBe(88);
    const ids = catalog.skills.map((skill) => skill.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps every core skill in the default profile", () => {
    const core = catalog.skills.filter((skill) => skill.tier === "core");
    const defaults = catalog.skills.filter((skill) => skill.profileIds.includes("default"));
    expect(core.length).toBeGreaterThanOrEqual(10);
    expect(defaults.map((skill) => skill.id).sort()).toEqual(core.map((skill) => skill.id).sort());
  });

  it("has a source and a license for every skill", () => {
    for (const skill of catalog.skills) {
      expect(skill.source.repo).toBeTruthy();
      expect(skill.source.license).toBeTruthy();
      if (skill.source.local) expect(skill.sourcePath).toBe(`skills/${skill.id}`);
      else expect(skill.source.commit).toMatch(/^[a-f0-9]{7,40}$/);
      expect(skill.content.length).toBeGreaterThan(100);
    }
  });

  it("resolves every dependency and pair", () => {
    const ids = new Set(catalog.skills.map((skill) => skill.id));
    for (const skill of catalog.skills) {
      for (const dependency of skill.requiresResolved) expect(ids.has(dependency)).toBe(true);
      for (const pair of skill.pairsWith) expect(ids.has(pair)).toBe(true);
    }
  });

  it("has no high-risk static findings", () => {
    const high = catalog.skills.filter((skill) => skill.safety.level === "high");
    expect(high).toEqual([]);
  });

  it("keeps profile counts and shorthand in sync", () => {
    for (const profile of catalog.profiles) {
      expect(profile.shorthand).toBe(`${profile.skills.length} skills`);
      expect(new Set(profile.skills).size).toBe(profile.skills.length);
    }
  });
});

describe("local skills", () => {
  it("live in skills/<id> and are never vendored", () => {
    const local = catalog.skills.filter((skill) => skill.source.local);
    expect(local.map((skill) => skill.id).sort()).toEqual([
      "agent-skills-workflow",
      "docs-writer",
      "mermaid-diagrams",
      "release-notes",
      "skill-hub",
    ]);
    for (const skill of local) {
      expect(skillPath(skill)).toBe(`skills/${skill.id}/SKILL.md`);
      expect(existsSync(join(ROOT, "vendor", skill.source.id))).toBe(false);
      expect(skill.description.length).toBeGreaterThan(40);
    }
  });

  it("keeps skill-hub in the default pack", () => {
    expect(catalog.profiles.find((profile) => profile.id === "default")?.skills).toContain("skill-hub");
  });
});

describe("index", () => {
  const markdown = renderIndexMarkdown(catalog);
  const json = renderIndexJson(catalog);

  it("lists every skill with a path that exists", () => {
    for (const skill of json.skills) {
      expect(existsSync(join(ROOT, skill.path))).toBe(true);
      expect(markdown).toContain(`[\`${skill.id}\`](${skill.path})`);
    }
  });

  it("routes only to known skills and lists plugins", () => {
    const ids = new Set(catalog.skills.map((skill) => skill.id));
    for (const route of catalog.routes) for (const id of route.skills) expect(ids.has(id)).toBe(true);
    expect(markdown).toContain("## Plugins");
    expect(markdown).toContain("google/elephant-goldfish-model");
  });

  it("has no timestamp, so unchanged registries produce no diff", () => {
    expect(markdown).not.toMatch(/\d{4}-\d{2}-\d{2}T/);
    expect(JSON.stringify(json)).not.toContain("generatedAt");
  });
});

describe("recommend", () => {
  it("normalizes dotted names", () => {
    expect(tokenize("Next.js app")).toEqual(expect.arrayContaining(["next.js", "nextjs", "next"]));
  });

  it("puts the routed skills first", () => {
    expect(recommend(catalog, "react next.js frontend", 3).map((entry) => entry.skill.id)).toContain(
      "react-best-practices",
    );
    const ops = recommend(catalog, "podman containers on a linux server", 3).map((entry) => entry.skill.id);
    expect(ops).toEqual(expect.arrayContaining(["linux-sysadmin", "podman-operator"]));
    expect(recommend(catalog, "mermaid diagram for the readme", 2)[0].skill.id).toBe("mermaid-diagrams");
    expect(recommend(catalog, "landing page with a waitlist", 3).map((entry) => entry.skill.id)).toContain("landing-page-design");
    expect(recommend(catalog, "figma mockup", 2)[0].skill.id).toBe("figma-designer");
  });

  it("returns nothing for stop words only", () => {
    expect(recommend(catalog, "I want to build a new app")).toEqual([]);
  });
});
