import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Source } from "./types.js";
import { ROOT, listFiles, readJson, skillDir } from "./registry.js";
import { scanSkill } from "./safety.js";
import { buildCatalog, writeCatalog } from "../scripts/build-catalog.js";

export interface FileChange {
  path: string;
  change: "added" | "removed" | "modified";
}

export interface SkillCheck {
  id: string;
  source: string;
  path: string;
  status: "unchanged" | "changed" | "removed";
  files: FileChange[];
  safety: "low" | "review" | "high";
  notes: string[];
}

export interface SourceCheck {
  id: string;
  repo: string;
  pinned: string;
  upstream: string | null;
  status: "current" | "behind" | "error" | "pinned";
  archived: boolean | null;
  pushedAt: string | null;
  stars: number | null;
  error?: string;
  skills: SkillCheck[];
  /** Skill folders upstream that this catalog does not track yet. Candidates, not installs. */
  untracked?: string[];
}

export interface RefreshReport {
  schemaVersion: 1;
  generatedAt: string;
  mode: "seed" | "check" | "applied";
  sources: SourceCheck[];
  summary: {
    checked: number;
    current: number;
    behind: number;
    errors: number;
    skillsChanged: number;
    deprecationCandidates: number;
    untracked?: number;
  };
  applied: string[];
  notes: string[];
}

function hashFile(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function hashes(dir: string): Map<string, string> {
  const map = new Map<string, string>();
  if (!existsSync(dir)) return map;
  for (const file of listFiles(dir)) {
    map.set(file, hashFile(join(dir, file)));
  }
  return map;
}

/** Every folder under root that holds a SKILL.md, as a repo-relative path. */
export function findSkillFolders(root: string): string[] {
  const out: string[] = [];
  for (const file of listFiles(root)) {
    if (!file.endsWith("/SKILL.md")) continue;
    if (file.split("/").some((part) => part === "node_modules" || part.startsWith(".git"))) continue;
    out.push(file.slice(0, -"/SKILL.md".length));
  }
  return out.sort();
}

export function diffTrees(before: string, after: string): FileChange[] {
  const a = hashes(before);
  const b = hashes(after);
  const changes: FileChange[] = [];
  for (const [file, hash] of b) {
    if (!a.has(file)) changes.push({ path: file, change: "added" });
    else if (a.get(file) !== hash) changes.push({ path: file, change: "modified" });
  }
  for (const file of a.keys()) {
    if (!b.has(file)) changes.push({ path: file, change: "removed" });
  }
  return changes.sort((left, right) => left.path.localeCompare(right.path));
}

function gitRemoteHead(url: string, branch: string): string {
  const output = execFileSync("git", ["ls-remote", url, `refs/heads/${branch}`], {
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    timeout: 30_000,
  });
  const line = output.split("\n").find(Boolean);
  if (!line) throw new Error(`No branch ${branch} at ${url}`);
  return line.split("\t")[0];
}

async function githubMeta(repo: string): Promise<{
  archived: boolean | null;
  pushedAt: string | null;
  stars: number | null;
}> {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "agent-skills-refresh",
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as {
      archived?: boolean;
      pushed_at?: string;
      stargazers_count?: number;
    };
    return {
      archived: data.archived ?? null,
      pushedAt: data.pushed_at ?? null,
      stars: data.stargazers_count ?? null,
    };
  } catch {
    return { archived: null, pushedAt: null, stars: null };
  }
}

function downloadSource(source: Source, commit: string): string {
  const root = mkdtempSync(join(tmpdir(), "agent-skills-"));
  const tarball = join(root, "source.tar.gz");
  // Large upstream tarballs can take longer on a slow link; AGENT_SKILLS_DOWNLOAD_TIMEOUT is in seconds.
  const seconds = Number(process.env.AGENT_SKILLS_DOWNLOAD_TIMEOUT) > 0 ? Number(process.env.AGENT_SKILLS_DOWNLOAD_TIMEOUT) : 120;
  const response = execFileSync(
    "curl",
    ["-fsSL", "--max-time", String(seconds), `https://codeload.github.com/${source.repo}/tar.gz/${commit}`, "-o", tarball],
    { stdio: "pipe", timeout: (seconds + 10) * 1000 },
  );
  void response;
  execFileSync("tar", ["-xzf", tarball, "-C", root], { timeout: 120_000 });
  const extracted = readdirSync(root).find((entry) => {
    const full = join(root, entry);
    return statSync(full).isDirectory();
  });
  if (!extracted) throw new Error(`Could not extract ${source.repo}`);
  return join(root, extracted);
}

export async function runRefresh(options: {
  apply: boolean;
  source?: string;
}): Promise<RefreshReport> {
  const sourceFile = join(ROOT, "registry", "sources.json");
  const sources = readJson<{ sources: Source[] }>(sourceFile);
  const skills = readJson<{ skills: Array<{ id: string; source: { id: string; path: string } }> }>(
    join(ROOT, "registry", "skills.json"),
  ).skills;

  const upstreamSources = sources.sources.filter((source) => !source.local);
  const selected = options.source
    ? upstreamSources.filter((source) => source.id === options.source)
    : upstreamSources;
  if (options.source && selected.length === 0) {
    throw new Error(`Unknown source "${options.source}"`);
  }

  const checks: SourceCheck[] = [];
  const applied: string[] = [];
  const notes: string[] = [];

  for (const source of selected) {
    const selected = skills.filter((skill) => skill.source.id === source.id);
    const pinned = source.commit;
    const meta = await githubMeta(source.repo);
    let upstream: string | null = null;
    try {
      upstream = gitRemoteHead(source.url, source.defaultBranch);
    } catch (error) {
      checks.push({
        id: source.id,
        repo: source.repo,
        pinned,
        upstream: null,
        status: "error",
        ...meta,
        error: error instanceof Error ? error.message : String(error),
        skills: selected.map((skill) => ({
          id: skill.id,
          source: source.id,
          path: skill.source.path,
          status: "unchanged",
          files: [],
          safety: "low",
          notes: ["Source could not be reached."],
        })),
      });
      continue;
    }

    if (upstream.slice(0, 7) === source.commit.slice(0, 7)) {
      checks.push({
        id: source.id,
        repo: source.repo,
        pinned,
        upstream,
        status: "current",
        ...meta,
        skills: selected.map((skill) => ({
          id: skill.id,
          source: source.id,
          path: skill.source.path,
          status: "unchanged",
          files: [],
          safety: "low",
          notes: [],
        })),
      });
      continue;
    }

    let extracted: string;
    try {
      extracted = downloadSource(source, upstream);
    } catch (error) {
      checks.push({
        id: source.id,
        repo: source.repo,
        pinned,
        upstream,
        status: "error",
        ...meta,
        error: error instanceof Error ? error.message : String(error),
        skills: [],
      });
      continue;
    }

    const skillChecks: SkillCheck[] = [];
    let blocked = false;
    for (const skill of selected) {
      const before = skillDir(source.id, skill.id);
      const after = join(extracted, skill.source.path);
      if (!existsSync(after)) {
        blocked = true;
        skillChecks.push({
          id: skill.id,
          source: source.id,
          path: skill.source.path,
          status: "removed",
          files: [],
          safety: "review",
          notes: ["Path no longer exists upstream. Deprecate or find a replacement before pinning."],
        });
        continue;
      }
      const files = diffTrees(before, after);
      const safety = scanSkill(after);
      skillChecks.push({
        id: skill.id,
        source: source.id,
        path: skill.source.path,
        status: files.length ? "changed" : "unchanged",
        files,
        safety: safety.level,
        notes: safety.level === "high" ? ["High-risk static scan findings."] : [],
      });
    }

    if (options.apply && !blocked) {
      for (const skill of skillChecks.filter((entry) => entry.status === "changed")) {
        const target = skillDir(source.id, skill.id);
        const after = join(extracted, skill.path);
        rmSync(target, { recursive: true, force: true });
        cpSync(after, target, { recursive: true });
      }
      const row = sources.sources.find((entry) => entry.id === source.id);
      if (row) row.commit = upstream.slice(0, 7);
      applied.push(source.id);
    }

    const didApply = options.apply && !blocked;
    checks.push({
      id: source.id,
      repo: source.repo,
      pinned: didApply ? upstream.slice(0, 7) : pinned,
      upstream,
      status: didApply ? "current" : "behind",
      ...meta,
      skills: skillChecks,
      untracked: findSkillFolders(extracted).filter(
        (path) => !selected.some((skill) => skill.source.path === path),
      ),
      error: blocked ? "One or more skill paths disappeared upstream; pin not applied." : undefined,
    });
    rmSync(extracted, { recursive: true, force: true });
  }

  if (options.apply && applied.length > 0) {
    writeFileSync(sourceFile, JSON.stringify(sources, null, 2) + "\n");
    const catalog = buildCatalog();
    writeCatalog(catalog);
    notes.push("Catalog rebuilt after applying reviewed changes.");
  }

  const report: RefreshReport = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    mode: options.apply ? "applied" : "check",
    sources: checks,
    summary: {
      checked: checks.length,
      current: checks.filter((entry) => entry.status === "current").length,
      behind: checks.filter((entry) => entry.status === "behind").length,
      errors: checks.filter((entry) => entry.status === "error").length,
      skillsChanged: checks.reduce(
        (total, entry) => total + entry.skills.filter((skill) => skill.status === "changed").length,
        0,
      ),
      deprecationCandidates: checks.reduce(
        (total, entry) => total + entry.skills.filter((skill) => skill.status === "removed").length,
        0,
      ),
      untracked: checks.reduce((total, entry) => total + (entry.untracked?.length ?? 0), 0),
    },
    applied,
    notes,
  };

  writeReport(report);
  return report;
}

export function seedReport(): RefreshReport {
  const sources = readJson<{ sources: Source[] }>(join(ROOT, "registry", "sources.json")).sources;
  const skills = readJson<{ skills: Array<{ id: string; source: { id: string; path: string } }> }>(
    join(ROOT, "registry", "skills.json"),
  ).skills;
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    mode: "seed",
    sources: sources.filter((source) => !source.local).map((source) => ({
      id: source.id,
      repo: source.repo,
      pinned: source.commit,
      upstream: source.commit,
      status: "pinned",
      archived: null,
      pushedAt: null,
      stars: null,
      skills: skills
        .filter((skill) => skill.source.id === source.id)
        .map((skill) => ({
          id: skill.id,
          source: source.id,
          path: skill.source.path,
          status: "unchanged",
          files: [],
          safety: "low",
          notes: ["Initial seed. No upstream check has run."],
        })),
    })),
    summary: {
      checked: 0,
      current: 0,
      behind: 0,
      errors: 0,
      skillsChanged: 0,
      deprecationCandidates: 0,
    },
    applied: [],
    notes: ["Seeded from pinned upstream commits. Run `pnpm agent-skills refresh --check`."],
  };
}

export function writeReport(report: RefreshReport): void {
  const reports = join(ROOT, "reports");
  mkdirSync(reports, { recursive: true });
  writeFileSync(join(reports, "latest.json"), JSON.stringify(report, null, 2) + "\n");
  const date = report.generatedAt.slice(0, 10);
  const lines = [
    `# Refresh report · ${date}`,
    "",
    `Mode: **${report.mode}**`,
    "",
    `Checked ${report.summary.checked} sources: ${report.summary.current} current, ` +
      `${report.summary.behind} behind, ${report.summary.errors} errors.`,
    `${report.summary.skillsChanged} skill folders changed, ` +
      `${report.summary.deprecationCandidates} deprecation candidates.`,
    "",
    "## Sources",
    "",
    "| Source | Pinned | Upstream | State | Skills changed |",
    "| --- | --- | --- | --- | --- |",
    ...report.sources.map(
      (source) =>
        `| ${source.repo} | ${source.pinned} | ${source.upstream ?? "?"} | ${source.status} | ` +
        `${source.skills.filter((skill) => skill.status === "changed").length} |`,
    ),
    "",
    "## Details",
    "",
    ...report.sources.flatMap((source) => [
      `### ${source.repo}`,
      "",
      ...source.skills.map((skill) => {
        if (skill.status === "unchanged") return `- \`${skill.id}\`: unchanged`;
        const files = skill.files.map((file) => `${file.change} ${file.path}`).join(", ");
        return `- \`${skill.id}\`: **${skill.status}** (${skill.safety}) ${files}`;
      }),
      ...(source.untracked?.length
        ? ["", `Untracked upstream skills (candidates, not installed): ${source.untracked.map((path) => `\`${path}\``).join(", ")}`]
        : []),
      "",
    ]),
    ...report.notes.map((note) => `- ${note}`),
    "",
    "Apply only after reading the diff and re-scoring the skill against docs/curation.md.",
    "",
  ];
  writeFileSync(join(reports, `refresh-${date}.md`), lines.join("\n"));
}
