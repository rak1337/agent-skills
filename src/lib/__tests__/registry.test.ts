import { describe, expect, it } from "vitest";
import { buildCatalog } from "../../scripts/build-catalog";

const catalog = buildCatalog();

describe("catalog", () => {
  it("contains the selected set and no duplicates", () => {
    expect(catalog.skills.length).toBe(46);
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
      expect(skill.source.commit).toMatch(/^[a-f0-9]{7,40}$/);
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
