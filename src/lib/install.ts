import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import type { Catalog, CatalogSkill } from "./types.js";
import { ROOT, SKILLS_DIR, VENDOR_DIR, skillDir } from "./registry.js";
import { treeHash } from "./hash.js";
import { manifestPath, resolveAgents, resolveTargets } from "./targets.js";
import type { ResolvedTarget } from "./targets.js";

export interface ManifestRecord {
  skill: string;
  source: string;
  method: "symlink" | "copy";
  installedAt: string;
  treeHash: string;
  agent?: string;
}

export interface Manifest {
  version: 1;
  root: string;
  installs: Record<string, ManifestRecord>;
}

export interface InstallOptions {
  skills: string[];
  profile?: string;
  agent: string;
  global: boolean;
  project?: string;
  copy: boolean;
  force: boolean;
  dryRun: boolean;
}

export interface InstallResult {
  installed: { skill: string; path: string; agent: string; method: string }[];
  skipped: { skill: string; path: string; reason: string }[];
  targets: string[];
}

export function readManifest(path: string): Manifest {
  if (!existsSync(path)) {
    return { version: 1, root: ROOT, installs: {} };
  }
  const parsed = JSON.parse(readFileSync(path, "utf8")) as Manifest;
  return {
    version: 1,
    root: parsed.root ?? ROOT,
    installs: parsed.installs ?? {},
  };
}

export function writeManifest(path: string, manifest: Manifest): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
}

export function expandSelection(catalog: Catalog, requested: string[]): CatalogSkill[] {
  const byId = new Map(catalog.skills.map((skill) => [skill.id, skill]));
  const seen = new Set<string>();
  const visit = (id: string) => {
    if (seen.has(id)) return;
    const skill = byId.get(id);
    if (!skill) throw new Error(`Unknown skill "${id}"`);
    seen.add(id);
    for (const required of skill.requiresResolved) visit(required);
  };
  for (const id of requested) visit(id);
  return catalog.skills.filter((skill) => seen.has(skill.id));
}

export function selectionFor(
  catalog: Catalog,
  options: Pick<InstallOptions, "skills" | "profile">,
): CatalogSkill[] {
  if (options.skills.length > 0) return expandSelection(catalog, options.skills);
  const profileId = options.profile ?? "default";
  if (profileId === "all") {
    return catalog.skills.filter((skill) => skill.status === "active");
  }
  const profile = catalog.profiles.find((entry) => entry.id === profileId);
  if (!profile) throw new Error(`Unknown profile "${profileId}"`);
  return expandSelection(catalog, profile.skills);
}

function isOurs(path: string, skill: CatalogSkill): boolean {
  if (!existsSync(path)) return false;
  try {
    const stat = lstatSync(path);
    if (stat.isSymbolicLink()) {
      return realpathSync(path) === realpathSync(skillDir(skill.source.id, skill.id));
    }
  } catch {
    return false;
  }
  return false;
}

function removePath(path: string): void {
  rmSync(path, { recursive: true, force: true });
}

export function install(options: InstallOptions): InstallResult {
  const catalog = JSON.parse(
    readFileSync(join(ROOT, "src", "generated", "catalog.json"), "utf8"),
  ) as Catalog;
  const selected = selectionFor(catalog, options);
  const agents = resolveAgents(options.agent);
  const targets = resolveTargets(agents, { global: options.global, project: options.project });
  const manifestFile = manifestPath(options.global, options.project);
  const manifest = readManifest(manifestFile);
  const result: InstallResult = {
    installed: [],
    skipped: [],
    targets: targets.map((target) => target.dir),
  };

  for (const target of targets) {
    if (!options.dryRun) mkdirSync(target.dir, { recursive: true });
    for (const skill of selected) {
      const source = skillDir(skill.source.id, skill.id);
      const dest = join(target.dir, skill.id);
      const managed = manifest.installs[dest];

      if (existsSync(dest) && !managed && !isOurs(dest, skill)) {
        result.skipped.push({
          skill: skill.id,
          path: dest,
          reason: "unmanaged path already exists; left untouched",
        });
        continue;
      }
      if (existsSync(dest) && managed && !options.force) {
        // Managed paths are safe to refresh, but a modified copy is not.
        if (managed.method === "copy") {
          const current = treeHash(dest);
          if (current !== managed.treeHash) {
            result.skipped.push({
              skill: skill.id,
              path: dest,
              reason: "copied files changed locally; use --force to replace",
            });
            continue;
          }
        }
      }
      if (existsSync(dest)) removePath(dest);

      let method: "symlink" | "copy" = options.copy ? "copy" : "symlink";
      if (options.dryRun) {
        result.installed.push({
          skill: skill.id,
          path: dest,
          agent: target.agent.name,
          method,
        });
        continue;
      }

      if (options.copy) {
        cpSync(source, dest, { recursive: true });
      } else {
        try {
          symlinkSync(source, dest, process.platform === "win32" ? "junction" : "dir");
        } catch {
          // Windows without Developer Mode, or a filesystem that rejects symlinks.
          cpSync(source, dest, { recursive: true });
          method = "copy";
        }
      }

      result.installed.push({
        skill: skill.id,
        path: dest,
        agent: target.agent.name,
        method,
      });
      manifest.installs[dest] = {
        skill: skill.id,
        source: skill.source.id,
        method,
        installedAt: new Date().toISOString(),
        treeHash: skill.treeHash,
        agent: target.agent.id,
      };
    }
  }

  if (!options.dryRun && result.installed.length > 0) {
    writeManifest(manifestFile, manifest);
  }
  return result;
}

export interface RemoveResult {
  removed: string[];
  skipped: { path: string; reason: string }[];
}

export function remove(options: {
  skills: string[];
  global: boolean;
  project?: string;
  force: boolean;
  dryRun: boolean;
}): RemoveResult {
  const manifestFile = manifestPath(options.global, options.project);
  const manifest = readManifest(manifestFile);
  const result: RemoveResult = { removed: [], skipped: [] };
  const wanted = new Set(options.skills);
  for (const [path, record] of Object.entries(manifest.installs)) {
    if (wanted.size > 0 && !wanted.has(record.skill)) continue;
    if (!existsSync(path)) {
      delete manifest.installs[path];
      continue;
    }
    if (record.method === "copy" && !options.force) {
      const current = treeHash(path);
      if (current !== record.treeHash) {
        result.skipped.push({ path, reason: "copied files changed locally; use --force" });
        continue;
      }
    }
    result.removed.push(path);
    if (!options.dryRun) {
      removePath(path);
      delete manifest.installs[path];
    }
  }
  if (!options.dryRun) writeManifest(manifestFile, manifest);
  return result;
}

export interface StatusRow {
  path: string;
  skill: string;
  method: string;
  agent: string;
  health: "ok" | "broken" | "modified" | "missing";
}

export function status(options: { global: boolean; project?: string }): StatusRow[] {
  const manifestFile = manifestPath(options.global, options.project);
  const manifest = readManifest(manifestFile);
  const rows: StatusRow[] = [];
  for (const [path, record] of Object.entries(manifest.installs)) {
    let health: StatusRow["health"] = "ok";
    if (!existsSync(path)) health = "missing";
    else if (record.method === "symlink") {
      try {
        if (!existsSync(realpathSync(path))) health = "broken";
      } catch {
        health = "broken";
      }
    } else {
      try {
        if (treeHash(path) !== record.treeHash) health = "modified";
      } catch {
        health = "broken";
      }
    }
    rows.push({
      path,
      skill: record.skill,
      method: record.method,
      agent: record.agent ?? "unknown",
      health,
    });
  }
  return rows.sort((a, b) => a.path.localeCompare(b.path));
}

export interface DoctorResult {
  errors: string[];
  warnings: string[];
  checked: number;
}

export function doctor(options: { global: boolean; project?: string }): DoctorResult {
  const catalog = JSON.parse(
    readFileSync(join(ROOT, "src", "generated", "catalog.json"), "utf8"),
  ) as Catalog;
  const errors: string[] = [];
  const warnings: string[] = [];
  const manifestFile = manifestPath(options.global, options.project);
  const manifest = readManifest(manifestFile);
  let checked = 0;

  for (const [path, record] of Object.entries(manifest.installs)) {
    checked += 1;
    const skill = catalog.skills.find((entry) => entry.id === record.skill);
    if (!skill) {
      errors.push(`${path}: unknown skill ${record.skill}`);
      continue;
    }
    if (!existsSync(path)) {
      errors.push(`${path}: missing; run pnpm agent-skills install ${record.skill} --force`);
      continue;
    }
    if (record.method === "symlink") {
      try {
        const real = realpathSync(path);
        const inside = [VENDOR_DIR, SKILLS_DIR].some((dir) => real.startsWith(resolve(dir) + sep));
        if (!inside) {
          errors.push(`${path}: symlink points outside this repository (${real})`);
        }
      } catch {
        errors.push(`${path}: broken symlink`);
      }
    } else if (treeHash(path) !== record.treeHash) {
      warnings.push(`${path}: copied files differ from the recorded version`);
    }
  }

  for (const skill of catalog.skills) {
    if (skill.status === "active" && skill.requiresResolved.length > 0) {
      for (const required of skill.requiresResolved) {
        if (!catalog.skills.some((entry) => entry.id === required)) {
          errors.push(`${skill.id}: missing dependency ${required}`);
        }
      }
    }
  }

  return { errors, warnings, checked };
}

export function targetsForDisplay(): string[] {
  // Kept for CLI output and tests; avoids resolving process.cwd at import time.
  return resolveTargets(resolveAgents("all"), { global: true }).map((target) => target.dir);
}
