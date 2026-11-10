import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import type {
  Category,
  CategoryId,
  ExternalPlugin,
  Route,
  Profile,
  Registry,
  SkillEntry,
  Source,
  Tier,
} from "./types.js";

export const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
export const REGISTRY_DIR = join(ROOT, "registry");
export const VENDOR_DIR = join(ROOT, "vendor");
export const SKILLS_DIR = join(ROOT, "skills");
/** Skills written in this repository. They live in skills/<id>/, not vendor/. */
export const LOCAL_SOURCE_ID = "agent-skills";
export const GENERATED_DIR = join(ROOT, "src", "generated");

const TIERS: Tier[] = ["core", "recommended", "specialist", "reference"];
const STATUSES = ["active", "watch", "deprecated", "archived"] as const;

export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

export function readSkillFrontmatter(content: string): {
  frontmatter: Record<string, unknown>;
  body: string;
} {
  if (!content.startsWith("---")) {
    return { frontmatter: {}, body: content };
  }
  const end = content.indexOf("\n---", 3);
  if (end === -1) return { frontmatter: {}, body: content };
  const raw = content.slice(3, end).trim();
  const body = content.slice(end + 4).replace(/^\s*\n/, "");
  let parsed: unknown = {};
  try {
    parsed = parseYaml(raw);
  } catch {
    parsed = {};
  }
  return {
    frontmatter:
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {},
    body,
  };
}

export function skillDir(sourceId: string, skillId: string): string {
  if (sourceId === LOCAL_SOURCE_ID) return join(SKILLS_DIR, skillId);
  return join(VENDOR_DIR, sourceId, skillId);
}

export function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  const walk = (current: string) => {
    for (const name of readdirSync(current)) {
      if (name === ".DS_Store") continue;
      const full = join(current, name);
      const stat = statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (stat.isFile()) out.push(relative(dir, full).split(sep).join("/"));
    }
  };
  walk(dir);
  return out.sort();
}

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function loadRegistry(): Registry {
  const skillsJson = readJson<{ skills: SkillEntry[] }>(join(REGISTRY_DIR, "skills.json"));
  const sourcesJson = readJson<{ sources: Source[] }>(join(REGISTRY_DIR, "sources.json"));
  const categoriesJson = readJson<{ categories: Category[] }>(
    join(REGISTRY_DIR, "categories.json"),
  );
  const profilesJson = readJson<{ profiles: Profile[] }>(join(REGISTRY_DIR, "profiles.json"));
  const routes = readJson<{ routes: Route[] }>(join(REGISTRY_DIR, "routes.json")).routes;
  const plugins = readJson<{ plugins: ExternalPlugin[] }>(join(REGISTRY_DIR, "plugins.json")).plugins;

  const errors: string[] = [];
  const warnings: string[] = [];
  const skills = skillsJson.skills;
  const sources = sourcesJson.sources;
  const categories = categoriesJson.categories;
  const profiles = profilesJson.profiles;

  const sourceIds = new Set<string>();
  for (const source of sources) {
    if (sourceIds.has(source.id)) errors.push(`duplicate source id: ${source.id}`);
    sourceIds.add(source.id);
    for (const key of ["repo", "url", "author", "license", "commit"] as const) {
      if (!source[key]) errors.push(`source ${source.id}: missing ${key}`);
    }
  }

  const categoryIds = new Set<string>();
  for (const category of categories) {
    if (categoryIds.has(category.id)) errors.push(`duplicate category id: ${category.id}`);
    categoryIds.add(category.id);
  }

  const profileIds = new Set<string>();
  for (const profile of profiles) {
    if (profileIds.has(profile.id)) errors.push(`duplicate profile id: ${profile.id}`);
    profileIds.add(profile.id);
    if (profile.skills.length === 0) errors.push(`profile ${profile.id}: no skills`);
    for (const id of profile.skills) {
      if (!skills.some((skill) => skill.id === id)) {
        errors.push(`profile ${profile.id}: unknown skill ${id}`);
      }
    }
    const unique = new Set(profile.skills);
    if (unique.size !== profile.skills.length) {
      errors.push(`profile ${profile.id}: duplicate skill entries`);
    }
  }

  const skillIds = new Set<string>();
  for (const skill of skills) {
    const where = `skill ${skill.id || "(missing id)"}`;
    if (!KEBAB.test(skill.id)) errors.push(`${where}: id must be kebab-case`);
    if (skillIds.has(skill.id)) errors.push(`${where}: duplicate id`);
    skillIds.add(skill.id);

    for (const key of [
      "name",
      "summary",
      "why",
      "notFor",
      "category",
      "tier",
      "addedAt",
      "lastReviewed",
      "status",
    ] as const) {
      if (!skill[key]) errors.push(`${where}: missing ${key}`);
    }
    if (!Array.isArray(skill.useWhen) || skill.useWhen.length < 2) {
      errors.push(`${where}: useWhen needs at least two entries`);
    }
    if (skill.summary && skill.summary.length > 220) {
      warnings.push(`${where}: summary is ${skill.summary.length} chars (target <= 220)`);
    }
    if (skill.why && skill.why.length > 520) {
      warnings.push(`${where}: why is ${skill.why.length} chars (target <= 520)`);
    }
    if (!TIERS.includes(skill.tier)) errors.push(`${where}: bad tier ${skill.tier}`);
    if (!STATUSES.includes(skill.status)) errors.push(`${where}: bad status ${skill.status}`);
    if (!categoryIds.has(skill.category)) errors.push(`${where}: unknown category`);
    if (!sourceIds.has(skill.source?.id)) errors.push(`${where}: unknown source`);
    if (!skill.source?.path) errors.push(`${where}: missing source.path`);
    if (skill.source?.path?.includes("..")) errors.push(`${where}: source.path escapes repo`);

    for (const required of skill.requires ?? []) {
      if (!skills.some((candidate) => candidate.id === required)) {
        errors.push(`${where}: requires unknown skill ${required}`);
      }
      if (required === skill.id) errors.push(`${where}: requires itself`);
    }
    for (const pair of skill.pairsWith ?? []) {
      if (!skills.some((candidate) => candidate.id === pair)) {
        errors.push(`${where}: pairsWith unknown skill ${pair}`);
      }
      if (pair === skill.id) errors.push(`${where}: pairsWith itself`);
    }
    for (const profileId of skill.profiles ?? []) {
      if (!profileIds.has(profileId)) errors.push(`${where}: unknown profile ${profileId}`);
    }

    const dir = skillDir(skill.source?.id ?? "", skill.id);
    const skillMd = join(dir, "SKILL.md");
    if (!existsSync(skillMd)) {
      errors.push(`${where}: missing ${relative(ROOT, skillMd)}`);
    } else {
      const content = readFileSync(skillMd, "utf8");
      const { frontmatter } = readSkillFrontmatter(content);
      const fmName = String(frontmatter.name ?? "");
      if (fmName && fmName !== skill.id && fmName !== skill.upstreamName) {
        warnings.push(`${where}: frontmatter name is "${fmName}"`);
      }
      if (!String(frontmatter.description ?? "").trim()) {
        warnings.push(`${where}: empty frontmatter description`);
      }
    }

    if (skill.status === "deprecated" && !skill.replacement && !skill.deprecationReason) {
      errors.push(`${where}: deprecated needs replacement or deprecationReason`);
    }
  }

  // Reverse-index profiles so the UI never has to trust two sources.
  for (const profile of profiles) {
    for (const id of profile.skills) {
      const skill = skills.find((candidate) => candidate.id === id);
      if (!skill) continue;
      const declared = new Set(skill.profiles ?? []);
      if (declared.size && !declared.has(profile.id)) {
        warnings.push(`skill ${id}: missing profile "${profile.id}" in its own profiles list`);
      }
    }
  }

  for (const route of routes) {
    if (!route.need || route.skills.length === 0) errors.push(`route "${route.need}": needs skills`);
    for (const id of route.skills) {
      if (!skillIds.has(id)) errors.push(`route "${route.need}": unknown skill ${id}`);
    }
  }
  for (const plugin of plugins) {
    if (skillIds.has(plugin.id)) errors.push(`plugin ${plugin.id}: id collides with a skill`);
    for (const key of ["repo", "url", "license", "commit"] as const) {
      if (!plugin[key]) errors.push(`plugin ${plugin.id}: missing ${key}`);
    }
    for (const pair of plugin.pairsWith) {
      if (!skillIds.has(pair)) errors.push(`plugin ${plugin.id}: pairsWith unknown skill ${pair}`);
    }
  }

  for (const warning of warnings) console.warn(`warn  ${warning}`);
  if (errors.length) {
    const message = errors.map((error) => `error ${error}`).join("\n");
    throw new Error(`Registry validation failed:\n${message}`);
  }

  return { skills, sources, categories, profiles, routes, plugins, root: ROOT };
}

export function categoryMap(categories: Category[]): Map<CategoryId, Category> {
  return new Map(categories.map((category) => [category.id, category]));
}

