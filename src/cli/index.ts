import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Command } from "commander";
import pc from "picocolors";
import type { Catalog, CatalogSkill } from "../lib/types.js";
import { GENERATED_DIR, ROOT } from "../lib/registry.js";
import { buildCatalog, writeCatalog } from "../scripts/build-catalog.js";
import {
  doctor,
  install,
  remove,
  selectionFor,
  status,
  targetsForDisplay,
} from "../lib/install.js";
import { AGENTS } from "../lib/targets.js";
import { runRefresh } from "../lib/refresh.js";
import { recommend } from "../lib/recommend.js";

const VERSION = (JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { version: string }).version;

function ensureCatalog(): Catalog {
  const path = join(GENERATED_DIR, "catalog.json");
  if (!existsSync(path)) {
    const catalog = buildCatalog();
    writeCatalog(catalog);
  }
  return JSON.parse(readFileSync(path, "utf8")) as Catalog;
}

function pad(value: string, width: number): string {
  if (value.length >= width) return value.slice(0, width);
  return value + " ".repeat(width - value.length);
}

function table(headers: string[], rows: string[][]): string {
  const widths = headers.map((header, index) =>
    Math.max(header.length, ...rows.map((row) => (row[index] ?? "").length)),
  );
  const line = (row: string[]) =>
    row
      .map((cell, index) => pad(cell, widths[index]))
      .join("  ")
      .trimEnd();
  return [line(headers), line(widths.map((width) => "─".repeat(width))), ...rows.map(line)].join(
    "\n",
  );
}

function tierColor(tier: string): (value: string) => string {
  if (tier === "core") return pc.bold;
  if (tier === "recommended") return pc.cyan;
  if (tier === "specialist") return pc.magenta;
  return pc.dim;
}

function printSkill(skill: CatalogSkill): void {
  console.log(pc.bold(skill.name) + pc.dim(`  ${skill.id}`));
  console.log(skill.summary);
  console.log("");
  console.log(pc.dim("why  ") + skill.why);
  console.log("");
  console.log(pc.dim("use  "));
  for (const use of skill.useWhen) console.log(`  - ${use}`);
  console.log(pc.dim("not  ") + skill.notFor);
  console.log("");
  console.log(
    `${pc.dim("where")}  ${skill.category} / ${skill.tier} / ${skill.status}` +
      (skill.profileIds.length ? ` / profiles: ${skill.profileIds.join(", ")}` : ""),
  );
  console.log(
    `${pc.dim("source")} ${skill.source.repo} · ${skill.sourcePath} @ ${skill.source.commit} · ${skill.source.license}`,
  );
  console.log(`${pc.dim("safety")} ${skill.safety.level} · ${skill.safety.scannedFiles} files scanned`);
  if (skill.requiresResolved.length) {
    console.log(`${pc.dim("needs")}  ${skill.requiresResolved.join(", ")}`);
  }
  if (skill.setup) console.log(`${pc.dim("setup")}  ${skill.setup}`);
  console.log("");
  console.log(pc.bold("install"));
  console.log(`  ${skill.installCommand}`);
}

const program = new Command();
program
  .name("agent-skills")
  .description("agent-skills: a skill hub for coding agents.")
  .version(VERSION);

program
  .command("list")
  .description("List skills.")
  .argument("[query]", "Optional text filter.")
  .option("--category <id>", "Filter by category.")
  .option("--tier <tier>", "Filter by tier.")
  .option("--status <status>", "Filter by status.")
  .option("--default", "Only the default profile.")
  .option("--json", "Print JSON.")
  .action((query, options) => {
    const catalog = ensureCatalog();
    const needle = (query ?? "").toLowerCase();
    const rows = catalog.skills.filter((skill) => {
      if (options.category && skill.category !== options.category) return false;
      if (options.tier && skill.tier !== options.tier) return false;
      if (options.status && skill.status !== options.status) return false;
      if (options.default && !skill.profileIds.includes("default")) return false;
      if (!needle) return true;
      return [skill.id, skill.name, skill.summary, ...(skill.tags ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    if (options.json) {
      console.log(JSON.stringify(rows, null, 2));
      return;
    }
    console.log(
      table(
        ["ID", "TIER", "CATEGORY", "DEFAULT", "STATUS", "SOURCE"],
        rows.map((skill) => [
          skill.id,
          tierColor(skill.tier)(skill.tier),
          skill.category,
          skill.profileIds.includes("default") ? "yes" : "",
          skill.status,
          skill.source.id,
        ]),
      ),
    );
    console.log("");
    console.log(pc.dim(`${rows.length} of ${catalog.stats.total} skills`));
  });

program
  .command("info")
  .description("Show one skill in detail.")
  .argument("<skill>", "Skill id.")
  .option("--json", "Print JSON.")
  .action((id, options) => {
    const catalog = ensureCatalog();
    const skill = catalog.skills.find((entry) => entry.id === id);
    if (!skill) {
      console.error(`Unknown skill "${id}". Run: pnpm agent-skills list`);
      process.exit(1);
    }
    if (options.json) {
      console.log(JSON.stringify(skill, null, 2));
      return;
    }
    printSkill(skill);
  });

program
  .command("recommend")
  .description("Shortlist skills for a goal or stack by keyword. The skill-hub skill makes the final pick.")
  .argument("<text...>", "Goal, stack, or requirement, e.g. \"next.js app with stripe\".")
  .option("-l, --limit <n>", "How many to show.", "10")
  .option("--json", "Print JSON.")
  .action((words: string[], options) => {
    const catalog = ensureCatalog();
    const results = recommend(catalog, words.join(" "), Number(options.limit) || 10);
    if (options.json) {
      console.log(
        JSON.stringify(
          results.map((entry) => ({ id: entry.skill.id, score: entry.score, reasons: entry.reasons })),
          null,
          2,
        ),
      );
      return;
    }
    if (!results.length) {
      console.log("No matches. Try naming the stack or the job, or read INDEX.md.");
      return;
    }
    console.log(
      table(
        ["SKILL", "TIER", "SCORE", "WHY"],
        results.map((entry) => [
          entry.skill.id,
          entry.skill.tier,
          entry.score.toFixed(1),
          entry.reasons.slice(0, 2).join("; "),
        ]),
      ),
    );
    console.log("");
    console.log(pc.dim(`Install: ./bin/agent-skills install ${results.slice(0, 3).map((entry) => entry.skill.id).join(" ")} --project .`));
  });

program
  .command("profiles")
  .description("List installable profiles.")
  .option("--json", "Print JSON.")
  .action((options) => {
    const catalog = ensureCatalog();
    if (options.json) {
      console.log(JSON.stringify(catalog.profiles, null, 2));
      return;
    }
    for (const profile of catalog.profiles) {
      console.log(pc.bold(profile.name) + pc.dim(`  ${profile.id} · ${profile.skills.length} skills`));
      console.log(`  ${profile.description}`);
      console.log(pc.dim(`  ${profile.skills.join(", ")}`));
      console.log("");
    }
  });

program
  .command("install")
  .description("Install a profile or specific skills into one or more agents.")
  .argument("[skills...]", "Skill ids. Omit to install a profile.")
  .option("-p, --profile <id>", "Profile to install when no skills are named.", "default")
  .option("-a, --agent <ids>", "all, or comma-separated agent ids.", "all")
  .option("-g, --global", "Install for the current user instead of the project.", false)
  .option("--project <path>", "Project root for project-local installs.")
  .option("-c, --copy", "Copy files instead of symlinking.", false)
  .option("-f, --force", "Replace managed copies that changed locally.", false)
  .option("-n, --dry-run", "Print the plan without writing.", false)
  .option("--json", "Print JSON.")
  .action((skills, options) => {
    const catalog = ensureCatalog();
    try {
      const selected = selectionFor(catalog, {
        skills,
        profile: options.profile,
      });
      const result = install({
        skills: skills.length ? skills : selected.map((skill) => skill.id),
        profile: options.profile,
        agent: options.agent,
        global: options.global,
        project: options.project,
        copy: options.copy,
        force: options.force,
        dryRun: options.dryRun,
      });
      if (options.json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }
      console.log(
        `${options.dryRun ? "Would install" : "Installed"} ${result.installed.length} links ` +
          `across ${result.targets.length} targets.`,
      );
      for (const target of result.targets) console.log(pc.dim(`  ${target}`));
      if (result.skipped.length) {
        console.log("");
        console.log(pc.yellow(`${result.skipped.length} skipped:`));
        for (const skip of result.skipped) console.log(`  ${skip.skill}: ${skip.reason}`);
      }
      if (options.dryRun) {
        console.log("");
        console.log(pc.dim("Dry run only. Re-run without --dry-run to write."));
      }
    } catch (error) {
      console.error(pc.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });

program
  .command("remove")
  .description("Remove skills installed by this tool.")
  .argument("[skills...]", "Skill ids. Omit to remove everything in the manifest.")
  .option("--global", "Remove from the user install instead of the project.", false)
  .option("--project <path>", "Project root for project-local installs.")
  .option("--force", "Remove copies even if they changed locally.", false)
  .option("--dry-run", "Print the plan without deleting.", false)
  .option("--json", "Print JSON.")
  .action((skills, options) => {
    const result = remove({
      skills,
      global: options.global,
      project: options.project,
      force: options.force,
      dryRun: options.dryRun,
    });
    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }
    console.log(`${options.dryRun ? "Would remove" : "Removed"} ${result.removed.length} paths.`);
    for (const path of result.removed) console.log(`  ${path}`);
    for (const skip of result.skipped) console.log(pc.yellow(`  skipped ${skip.path}: ${skip.reason}`));
  });

program
  .command("status")
  .description("Show installed skills and link health.")
  .option("--global", "Read the user manifest.", false)
  .option("--project <path>", "Project root for project-local installs.")
  .option("--json", "Print JSON.")
  .action((options) => {
    const rows = status({ global: options.global, project: options.project });
    if (options.json) {
      console.log(JSON.stringify(rows, null, 2));
      return;
    }
    if (!rows.length) {
      console.log("No managed installs found.");
      console.log(pc.dim(`Manifest: ${options.global ? "~/.agent-skills/manifest.json" : ".agent-skills/manifest.json"}`));
      return;
    }
    console.log(
      table(
        ["SKILL", "AGENT", "METHOD", "HEALTH", "PATH"],
        rows.map((row) => [row.skill, row.agent, row.method, row.health, row.path]),
      ),
    );
  });

program
  .command("doctor")
  .description("Check the registry, install manifests, and generated catalog.")
  .option("--global", "Check the user manifest.", false)
  .option("--project <path>", "Project root for project-local installs.")
  .action((options) => {
    ensureCatalog();
    const result = doctor({ global: options.global, project: options.project });
    console.log(`Checked ${result.checked} managed installs.`);
    if (result.warnings.length) {
      for (const warning of result.warnings) console.log(pc.yellow(`warn  ${warning}`));
    }
    if (result.errors.length) {
      for (const error of result.errors) console.log(pc.red(`error ${error}`));
      process.exit(1);
    }
    console.log(pc.green("No problems found."));
  });

program
  .command("refresh")
  .description("Check upstream sources against pinned commits. Use --apply after review.")
  .option("--check", "Check without applying. This is the default.", false)
  .option("--apply", "Apply reviewed changes and update pins.", false)
  .option("--source <id>", "Check one source only.")
  .option("--json", "Print the full report.")
  .action(async (options) => {
    try {
      const report = await runRefresh({ apply: options.apply, source: options.source });
      if (options.json) {
        console.log(JSON.stringify(report, null, 2));
        return;
      }
      console.log(
        `checked ${report.summary.checked} sources · ${report.summary.current} current · ` +
          `${report.summary.behind} behind · ${report.summary.errors} errors`,
      );
      console.log(
        `${report.summary.skillsChanged} skill folders changed · ` +
          `${report.summary.deprecationCandidates} deprecation candidates · ` +
          `${report.summary.untracked ?? 0} untracked upstream skills`,
      );
      if (report.applied.length) console.log(`applied: ${report.applied.join(", ")}`);
      console.log("report: reports/latest.json");
      if (report.summary.errors > 0) process.exitCode = 2;
    } catch (error) {
      console.error(pc.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });

program
  .command("targets")
  .description("Show supported agent paths.")
  .action(() => {
    console.log(table(["AGENT", "GLOBAL", "PROJECT"], AGENTS.map((agent) => [agent.id, agent.globalDir, agent.projectDir])));
    console.log("");
    console.log(pc.dim(`Global defaults: ${targetsForDisplay().join(", ")}`));
  });

program.parse();
