import catalogJson from "@/generated/catalog.json";
import type { Catalog, CatalogSkill, Category, Profile } from "@/lib/types";

export const catalog = catalogJson as unknown as Catalog;
export const skills = catalog.skills;
export const categories = [...catalog.categories].sort((a, b) => a.number.localeCompare(b.number));
export const profiles = catalog.profiles;

export const categoryById = new Map<string, Category>(
  categories.map((category) => [category.id, category]),
);
export const skillById = new Map<string, CatalogSkill>(
  skills.map((skill) => [skill.id, skill]),
);

export const ACCENT: Record<string, string> = {
  think: "var(--cobalt)",
  build: "var(--ink)",
  review: "var(--vermillion)",
  craft: "var(--saffron)",
  communicate: "var(--moss)",
  ship: "var(--plum)",
  systems: "var(--teal)",
  meta: "var(--slate)",
};

export const TIER_LABEL: Record<string, string> = {
  core: "Core",
  recommended: "Recommended",
  specialist: "Specialist",
  reference: "Reference",
};

export const STATUS_LABEL: Record<string, string> = {
  active: "Active",
  watch: "Watch",
  deprecated: "Deprecated",
  archived: "Archived",
};

export const AGENT_OPTIONS = [
  { id: "all", name: "Every agent" },
  { id: "claude-code", name: "Claude Code" },
  { id: "codex", name: "Codex" },
  { id: "cursor", name: "Cursor" },
  { id: "opencode", name: "OpenCode" },
  { id: "dsh", name: "DeepSeek" },
] as const;

export function accentFor(skill: Pick<CatalogSkill, "category"> | string): string {
  const id = typeof skill === "string" ? skill : skill.category;
  return ACCENT[id] ?? "var(--ink)";
}

export function profileFor(id: string): Profile | undefined {
  return profiles.find((profile) => profile.id === id);
}

export function skillsForProfile(id: string): CatalogSkill[] {
  const profile = profileFor(id);
  if (!profile) return [];
  return profile.skills.map((skillId) => skillById.get(skillId)).filter(Boolean) as CatalogSkill[];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function installCommand(options: {
  profile?: string;
  skillIds?: string[];
  agent?: string;
  global?: boolean;
}): string {
  const parts = ["pnpm loadout install"];
  if (options.skillIds && options.skillIds.length > 0) {
    parts.push(...options.skillIds);
  } else if (options.profile) {
    parts.push("--profile", options.profile);
  }
  if (options.agent && options.agent !== "all") parts.push("--agent", options.agent);
  if (options.global) parts.push("--global");
  return parts.join(" ");
}

export function isDefault(skill: CatalogSkill): boolean {
  return skill.profileIds.includes("default");
}

export function pairedSkills(skill: CatalogSkill): CatalogSkill[] {
  return skill.pairsWith
    .map((id) => skillById.get(id))
    .filter(Boolean)
    .slice(0, 4) as CatalogSkill[];
}

export function searchSkills(query: string, pool: CatalogSkill[] = skills): CatalogSkill[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return pool;
  return pool.filter((skill) =>
    [
      skill.id,
      skill.name,
      skill.summary,
      skill.why,
      skill.category,
      skill.tier,
      skill.source.repo,
      ...skill.tags,
    ]
      .join(" ")
      .toLowerCase()
      .includes(needle),
  );
}
