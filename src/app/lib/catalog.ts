import catalog from "virtual:web-catalog";
import type { Category, Profile, WebSkill } from "@/lib/types";

export { catalog };
export const skills = catalog.skills;
export const categories = [...catalog.categories].sort((a, b) => a.number.localeCompare(b.number));
export const profiles = catalog.profiles;

export const categoryById = new Map<string, Category>(
  categories.map((category) => [category.id, category]),
);
export const skillById = new Map<string, WebSkill>(
  skills.map((skill) => [skill.id, skill]),
);

export const ACCENT: Record<string, string> = {
  think: "var(--cobalt)",
  architect: "var(--sky)",
  build: "var(--ink)",
  review: "var(--vermillion)",
  craft: "var(--saffron)",
  document: "var(--moss)",
  ship: "var(--plum)",
  operate: "var(--sand)",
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

export function profileFor(id: string): Profile | undefined {
  return profiles.find((profile) => profile.id === id);
}

export function skillsForProfile(id: string): WebSkill[] {
  const profile = profileFor(id);
  if (!profile) return [];
  return profile.skills.map((skillId) => skillById.get(skillId)).filter(Boolean) as WebSkill[];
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

export function isDefault(skill: WebSkill): boolean {
  return skill.profileIds.includes("default");
}

export function pairedSkills(skill: WebSkill): WebSkill[] {
  return skill.pairsWith
    .map((id) => skillById.get(id))
    .filter(Boolean)
    .slice(0, 4) as WebSkill[];
}

export function searchSkills(query: string, pool: WebSkill[] = skills): WebSkill[] {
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
