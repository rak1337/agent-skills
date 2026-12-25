export type Tier = "core" | "recommended" | "specialist" | "reference";
export type SkillStatus = "active" | "watch" | "deprecated" | "archived";
export type CategoryId =
  | "think"
  | "architect"
  | "build"
  | "review"
  | "craft"
  | "document"
  | "ship"
  | "operate"
  | "systems"
  | "meta";

export interface SourceRef {
  id: string;
  path: string;
}

export interface Source {
  id: string;
  repo: string;
  url: string;
  author: string;
  license: string;
  licensePath: string;
  commit: string;
  defaultBranch: string;
  whyTrust: string;
  homepage: string;
  /** True for skills written in this repository (skills/<id>/). Never refreshed from upstream. */
  local?: boolean;
}

export interface SkillEntry {
  id: string;
  name: string;
  summary: string;
  why: string;
  useWhen: string[];
  notFor: string;
  category: CategoryId;
  tier: Tier;
  source: SourceRef;
  requires: string[];
  pairsWith: string[];
  profiles: string[];
  tags: string[];
  signal?: string;
  setup?: string;
  upstreamName?: string;
  invocation?: "auto" | "manual";
  addedAt: string;
  lastReviewed: string;
  status: SkillStatus;
  replacement?: string;
  deprecationReason?: string;
}

export interface Category {
  id: CategoryId;
  number: string;
  name: string;
  tagline: string;
  description: string;
  accent: string;
}

export interface Profile {
  id: string;
  name: string;
  shorthand: string;
  description: string;
  useWhen: string;
  skills: string[];
}

export interface SkillFile {
  path: string;
  bytes: number;
  kind: "markdown" | "code" | "data" | "asset";
}

export interface SafetyFinding {
  severity: "high" | "medium" | "info";
  file: string;
  line: number;
  match: string;
  note: string;
}

export interface SafetyReport {
  level: "low" | "review" | "high";
  scannedFiles: number;
  codeFiles: number;
  findings: SafetyFinding[];
}

export interface CatalogSkill extends Omit<SkillEntry, "source" | "profiles"> {
  source: Source;
  sourcePath: string;
  description: string;
  body: string;
  content: string;
  frontmatter: Record<string, unknown>;
  files: SkillFile[];
  bytes: number;
  treeHash: string;
  safety: SafetyReport;
  invocation: "auto" | "manual";
  profileIds: string[];
  requiresResolved: string[];
  installCommand: string;
}

/** A skill as the site's first script carries it: everything but the text of its SKILL.md. */
export interface WebSkill extends Omit<CatalogSkill, "body" | "content"> {
  /** Lines in `body`. */
  lines: number;
}

/** What /skill-text/<id>.json holds. */
export type SkillText = Pick<CatalogSkill, "id" | "body" | "content">;

export interface CatalogStats {
  total: number;
  active: number;
  deprecated: number;
  defaultCount: number;
  categoryCounts: Record<string, number>;
  tierCounts: Record<Tier, number>;
  sourceCount: number;
  bytes: number;
  manualCount: number;
  safety: { low: number; review: number; high: number };
}

export interface Route {
  need: string;
  skills: string[];
  keywords: string[];
}

export interface ExternalPlugin {
  id: string;
  name: string;
  repo: string;
  url: string;
  license: string;
  commit: string;
  summary: string;
  why: string;
  useWhen: string[];
  notFor: string;
  skills: string[];
  pairsWith: string[];
  install: Record<string, string>;
}

export interface Catalog {
  generatedAt: string;
  stats: CatalogStats;
  categories: Category[];
  profiles: Profile[];
  sources: Source[];
  routes: Route[];
  plugins: ExternalPlugin[];
  skills: CatalogSkill[];
}

export interface Registry {
  skills: SkillEntry[];
  sources: Source[];
  categories: Category[];
  profiles: Profile[];
  routes: Route[];
  plugins: ExternalPlugin[];
  root: string;
}

export interface WebCatalog extends Omit<Catalog, "skills"> {
  skills: WebSkill[];
}
