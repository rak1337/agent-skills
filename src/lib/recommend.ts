import type { Catalog, CatalogSkill } from "./types.js";

export interface Recommendation {
  skill: CatalogSkill;
  score: number;
  reasons: string[];
}

const STOP = new Set([
  "a", "an", "and", "app", "for", "i", "in", "is", "it", "me", "my", "of", "on", "or", "the",
  "to", "want", "we", "with", "need", "build", "building", "make", "using", "use", "new",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9.+#-]+/)
    .map((word) => word.replace(/^[.-]+|[.-]+$/g, ""))
    .flatMap((word) => (word.includes(".") ? [word, word.replace(/\./g, ""), ...word.split(".")] : [word]))
    .filter((word) => word.length > 1 && !STOP.has(word));
}

function matches(haystack: string[], word: string): boolean {
  return haystack.some((entry) => entry === word || (word.length > 3 && entry.startsWith(word)));
}

/**
 * Keyword shortlist. It does not read the project; the skill-hub skill makes the final call.
 */
export function recommend(catalog: Catalog, query: string, limit = 10): Recommendation[] {
  const words = [...new Set(tokenize(query))];
  if (!words.length) return [];
  const scores = new Map<string, Recommendation>();
  const bump = (skill: CatalogSkill, points: number, reason: string) => {
    const entry = scores.get(skill.id) ?? { skill, score: 0, reasons: [] };
    entry.score += points;
    if (!entry.reasons.includes(reason)) entry.reasons.push(reason);
    scores.set(skill.id, entry);
  };
  const byId = new Map(catalog.skills.map((skill) => [skill.id, skill]));

  for (const route of catalog.routes) {
    const hits = words.filter((word) => matches(route.keywords, word));
    if (!hits.length) continue;
    route.skills.forEach((id, position) => {
      const skill = byId.get(id);
      if (skill) bump(skill, 4 * hits.length - position, `route: ${route.need}`);
    });
  }

  for (const skill of catalog.skills) {
    const tags = skill.tags.map((tag) => tag.toLowerCase());
    const name = tokenize(`${skill.id} ${skill.name}`);
    const text = tokenize(`${skill.summary} ${skill.useWhen.join(" ")}`);
    for (const word of words) {
      if (matches(tags, word)) bump(skill, 3, `tag: ${word}`);
      if (matches(name, word)) bump(skill, 3, `name: ${word}`);
      else if (matches(text, word)) bump(skill, 1, `text: ${word}`);
    }
  }

  const tierBonus: Record<string, number> = { core: 1, recommended: 0.5, specialist: 0, reference: -1 };
  return [...scores.values()]
    .filter((entry) => entry.skill.status === "active")
    .map((entry) => ({ ...entry, score: entry.score + (tierBonus[entry.skill.tier] ?? 0) }))
    .sort((left, right) => right.score - left.score || left.skill.id.localeCompare(right.skill.id))
    .slice(0, limit);
}
