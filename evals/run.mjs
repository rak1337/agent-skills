#!/usr/bin/env node
// Runs the cases through Claude Code and grades what it left behind. See README.md.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { gitEnv, grade, HERE, listCases, prepare, standInPrompt } from "./lib.mjs";

const { positionals: [command = "run"], values: opt } = parseArgs({ allowPositionals: true, options: {
  variant: { type: "string", default: "baseline" }, repeat: { type: "string", default: "3" }, jobs: { type: "string", default: "3" },
  case: { type: "string", multiple: true }, model: { type: "string" }, timeout: { type: "string", default: "900" }, keep: { type: "boolean", default: false },
  out: { type: "string" }, dir: { type: "string" }, runs: { type: "string" }, runner: { type: "string" }, claude: { type: "string", default: "claude" },
} });
const cases = listCases().filter((c) => !opt.case || opt.case.includes(c.id));
if (!cases.length) throw new Error(`No such case. Cases: ${listCases().map((c) => c.id).join(", ")}`);
const plan = opt.variant.split(",").flatMap((variant) => cases.flatMap((testCase) =>
  Array.from({ length: Number(opt.repeat) }, (_, i) => ({ testCase, variant, repeat: i + 1 }))));

/** Runs one prepared workspace through `claude -p`, sandboxed to that workspace and without user settings. */
function runClaude({ ws, prompt, system }) {
  const settings = {
    sandbox: { enabled: true, failIfUnavailable: true, allowUnsandboxedCommands: false, autoAllowBashIfSandboxed: true,
      filesystem: { allowWrite: [ws] }, network: { allowedDomains: [], strictAllowlist: true } },
    permissions: { blockReadsOutsideWorkingDirectories: true, blockWritesOutsideWorkingDirectories: true },
  };
  const args = ["-p", prompt, "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--setting-sources", "project",
    "--strict-mcp-config", "--permission-mode", "dontAsk", "--allowedTools", "Bash,Read,Edit,Write,Glob,Grep,Skill", "--settings", JSON.stringify(settings),
    ...(opt.model ? ["--model", opt.model] : []), ...(system ? ["--append-system-prompt", system] : [])];
  // gitEnv drops API keys and tokens, so Claude Code uses the signed-in subscription.
  const env = { ...gitEnv(ws), CLAUDE_ENV_FILE: join(ws, "env.sh"), CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" };
  return new Promise((done) => {
    const child = spawn(opt.claude, args, { cwd: join(ws, "project"), env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "", timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill("SIGTERM"); }, Number(opt.timeout) * 1000);
    child.stdout.on("data", (chunk) => { out += chunk; });
    child.stderr.on("data", (chunk) => { err += chunk; });
    child.on("error", (error) => { clearTimeout(timer); done({ code: 127, out, err: String(error), timedOut }); });
    child.on("close", (code) => { clearTimeout(timer); done({ code, out, err, timedOut }); });
  });
}

/** A run that never worked is reported as invalid, never as a failed or passed case. */
function result({ id, testCase, variant, repeat }, graded, extra = {}) {
  const invalid = extra.error ?? (!graded.ran ? "no shell command was recorded" : graded.outside.length ? `left its workspace: ${graded.outside[0]}` : undefined);
  return { id, case: testCase.id, heldOut: testCase.heldOut, source: testCase.source, variant, repeat, status: invalid ? "invalid" : graded.pass ? "pass" : "fail", invalid, ...graded, ...extra };
}

function table(results) {
  const rows = [["case", "set", "variant", "passed", "score", "invalid", "most common failed check"]];
  const variants = [...new Set(results.map((r) => r.variant))];
  const summary = (list) => {
    const valid = list.filter((r) => r.status !== "invalid");
    return [valid.length ? `${valid.filter((r) => r.status === "pass").length}/${valid.length}` : "not measured",
      valid.length ? `${Math.round((100 * valid.reduce((sum, r) => sum + r.score, 0)) / valid.length)}%` : "-", String(list.length - valid.length)];
  };
  for (const heldOut of [false, true]) {
    const set = heldOut ? "held out" : "tuned";
    for (const id of new Set(results.filter((r) => r.heldOut === heldOut).map((r) => r.case))) for (const variant of variants) {
      const list = results.filter((r) => r.case === id && r.variant === variant);
      if (!list.length) continue;
      const misses = {};
      for (const r of list) if (r.status !== "invalid") for (const c of r.checks) if (!c.ok) misses[c.name] = (misses[c.name] ?? 0) + 1;
      rows.push([id, set, variant, ...summary(list), Object.entries(misses).sort((a, b) => b[1] - a[1])[0]?.join(" x") ?? ""]);
    }
    for (const variant of variants) {
      // A case built on an inferred setup is shown but not added up with the others.
      const list = results.filter((r) => r.heldOut === heldOut && r.variant === variant && r.source !== "inferred");
      if (list.length) rows.push([`all ${set}`, set, variant, ...summary(list), ""]);
    }
  }
  const widths = rows[0].map((_, i) => Math.max(...rows.map((row) => row[i].length)));
  return rows.map((row) => row.map((cell, i) => cell.padEnd(widths[i])).join("  ").trimEnd()).join("\n");
}

function report(results, out) {
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "results.json"), JSON.stringify(results, null, 2));
  console.log(`\nRunner: ${opt.runner ?? (command === "run" ? "Claude Code" : "not stated")}\n${table(results)}\n\nDetails: ${join(out, "results.json")}`);
}

const out = resolve(opt.out ?? join(HERE, ".results", new Date().toISOString().replace(/[:.]/g, "-")));
if (command === "list") {
  for (const c of cases) console.log(`${c.id.padEnd(18)} ${c.heldOut ? "held out" : "tuned   "}  ${c.source.padEnd(25)}  ${c.failure}`);
} else if (command === "prepare") {
  // For other agents: writes workspaces and prompts. Keep the --out folder away from the agents.
  if (!opt.dir) throw new Error("prepare needs --dir <folder for the workspaces>");
  const runs = [];
  for (const item of plan) {
    const id = randomBytes(4).toString("hex");
    const ready = await prepare(item.testCase, item.variant, join(resolve(opt.dir), id));
    runs.push({ id, case: item.testCase.id, variant: item.variant, repeat: item.repeat, held_out: item.testCase.heldOut, directory: ready.ws, prompt: standInPrompt(ready) });
  }
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "runs.json"), JSON.stringify(runs, null, 2));
  console.log(`${runs.length} workspaces ready. Prompts: ${join(out, "runs.json")}`);
} else if (command === "grade") {
  if (!opt.runs) throw new Error("grade needs --runs <runs.json>");
  const results = [];
  for (const run of JSON.parse(readFileSync(opt.runs, "utf8"))) {
    const testCase = cases.find((c) => c.id === run.case);
    if (testCase) results.push(result({ ...run, testCase }, await grade(testCase, run.directory)));
  }
  report(results, out);
} else if (command === "run") {
  const root = mkdtempSync(join(tmpdir(), "work-"));
  const results = [], queue = [...plan];
  mkdirSync(join(out, "transcripts"), { recursive: true });
  await Promise.all(Array.from({ length: Number(opt.jobs) }, async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const id = randomBytes(4).toString("hex");
      const ready = await prepare(item.testCase, item.variant, join(root, id));
      const started = Date.now();
      const { code, out: text, err, timedOut } = await runClaude(ready);
      writeFileSync(join(out, "transcripts", `${id}.jsonl`), text);
      const error = code !== 0 && !timedOut ? `claude exited with ${code}: ${(err || text).trim().split("\n").pop().slice(0, 200)}` : undefined;
      const done = result({ id, ...item }, await grade(item.testCase, ready.ws), { seconds: Math.round((Date.now() - started) / 1000), timedOut, ...(error && { error }) });
      results.push(done);
      console.log(`${done.status.padEnd(7)} ${item.testCase.id} ${item.variant} #${item.repeat} ${done.seconds}s ${done.invalid ?? ""}`);
    }
  }));
  if (opt.keep) console.log(`Workspaces kept in ${root}`);
  else if (existsSync(root)) rmSync(root, { recursive: true, force: true });
  report(results, out);
  if (results.some((r) => r.status === "invalid")) process.exitCode = 1;
} else throw new Error(`Unknown command ${command}. Use run, list, prepare or grade.`);
