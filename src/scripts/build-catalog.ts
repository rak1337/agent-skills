import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type {
  Catalog,
  CatalogSkill,
  CatalogStats,
  SafetyReport,
  SkillEntry,
  Tier,
} from "../lib/types.js";
import {
  GENERATED_DIR,
  ROOT,
  categoryMap,
  loadRegistry,
  readSkillFrontmatter,
  skillDir,
} from "../lib/registry.js";
import { describeFiles, treeHash } from "../lib/hash.js";
import { scanSkill } from "../lib/safety.js";
import { renderIndexJson, renderIndexMarkdown } from "../lib/index-doc.js";

const TIER_ORDER: Tier[] = ["core", "recommended", "specialist", "reference"];

function resolveRequires(
  id: string,
  byId: Map<string, SkillEntry>,
  seen = new Set<string>(),
): string[] {
  const skill = byId.get(id);
  if (!skill) return [...seen];
  for (const required of skill.requires ?? []) {
    if (seen.has(required) || required === id) continue;
    seen.add(required);
    resolveRequires(required, byId, seen);
  }
  return [...seen].sort();
}

export function buildCatalog(): Catalog {
  const registry = loadRegistry();
  const categories = categoryMap(registry.categories);
  const sources = new Map(registry.sources.map((source) => [source.id, source]));
  const byId = new Map(registry.skills.map((skill) => [skill.id, skill]));
  const profileIds = new Map<string, string[]>();
  for (const profile of registry.profiles) {
    for (const id of profile.skills) {
      profileIds.set(id, [...(profileIds.get(id) ?? []), profile.id]);
    }
  }

  const skills: CatalogSkill[] = registry.skills.map((skill) => {
    const source = sources.get(skill.source.id);
    if (!source) throw new Error(`Unknown source for ${skill.id}`);
    const dir = skillDir(skill.source.id, skill.id);
    const content = readFileSync(join(dir, "SKILL.md"), "utf8");
    const { frontmatter, body } = readSkillFrontmatter(content);
    const files = describeFiles(dir);
    const safety: SafetyReport = scanSkill(dir);
    const manual =
      skill.invocation === "manual" || frontmatter["disable-model-invocation"] === true;
    return {
      ...skill,
      source,
      sourcePath: skill.source.path,
      description: String(frontmatter.description ?? skill.summary),
      body,
      content,
      frontmatter,
      files,
      bytes: files.reduce((total, file) => total + file.bytes, 0),
      treeHash: treeHash(dir, files.map((file) => file.path)),
      safety,
      invocation: manual ? "manual" : "auto",
      profileIds: profileIds.get(skill.id) ?? [],
      requiresResolved: resolveRequires(skill.id, byId),
      installCommand: `./bin/agent-skills install ${skill.id} --agent all --global`,
    };
  });

  const stats: CatalogStats = {
    total: skills.length,
    active: skills.filter((skill) => skill.status === "active").length,
    deprecated: skills.filter(
      (skill) => skill.status === "deprecated" || skill.status === "archived",
    ).length,
    defaultCount: skills.filter((skill) => skill.profileIds.includes("default")).length,
    categoryCounts: Object.fromEntries(
      registry.categories.map((category) => [
        category.id,
        skills.filter((skill) => skill.category === category.id).length,
      ]),
    ),
    tierCounts: Object.fromEntries(
      TIER_ORDER.map((tier) => [tier, skills.filter((skill) => skill.tier === tier).length]),
    ) as Record<Tier, number>,
    sourceCount: new Set(skills.map((skill) => skill.source.id)).size,
    bytes: skills.reduce((total, skill) => total + skill.bytes, 0),
    manualCount: skills.filter((skill) => skill.invocation === "manual").length,
    safety: {
      low: skills.filter((skill) => skill.safety.level === "low").length,
      review: skills.filter((skill) => skill.safety.level === "review").length,
      high: skills.filter((skill) => skill.safety.level === "high").length,
    },
  };

  return {
    generatedAt: new Date().toISOString(),
    stats,
    categories: registry.categories,
    profiles: registry.profiles,
    sources: registry.sources,
    routes: registry.routes,
    plugins: registry.plugins,
    skills,
  };
}

export function writeCatalog(catalog: Catalog): void {
  mkdirSync(GENERATED_DIR, { recursive: true });
  writeFileSync(join(GENERATED_DIR, "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");

  const lock = {
    generatedAt: catalog.generatedAt,
    sources: catalog.sources.map((source) => ({
      id: source.id,
      repo: source.repo,
      commit: source.commit,
      license: source.license,
    })),
    skills: catalog.skills.map((skill) => ({
      id: skill.id,
      source: skill.source.id,
      path: skill.sourcePath,
      treeHash: skill.treeHash,
      bytes: skill.bytes,
      files: skill.files.length,
      safety: skill.safety.level,
    })),
  };
  writeFileSync(join(ROOT, "registry", "vendor-lock.json"), JSON.stringify(lock, null, 2) + "\n");
  writeFileSync(join(ROOT, "INDEX.md"), renderIndexMarkdown(catalog));
  writeFileSync(join(ROOT, "index.json"), JSON.stringify(renderIndexJson(catalog), null, 2) + "\n");
}

if (fileURLToPath(import.meta.url) === resolve(process.argv[1] ?? "")) {
  const catalog = buildCatalog();
  writeCatalog(catalog);
  console.log(
    `catalog: ${catalog.stats.total} skills, ${catalog.stats.defaultCount} default, ` +
      `${catalog.stats.sourceCount} sources, ${(catalog.stats.bytes / 1024 / 1024).toFixed(1)} MB`,
  );
  console.log(
    `safety: ${catalog.stats.safety.low} low, ${catalog.stats.safety.review} review, ` +
      `${catalog.stats.safety.high} high`,
  );
}
