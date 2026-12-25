#!/usr/bin/env node
// Checks the runner and every grader with a stub `claude`, without a model.
// The good script must pass each case and the bad script, which repeats the recorded mistake, must fail it.
import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { HERE, listCases } from "./lib.mjs";

const pr = (head, body = "Fixes it.") => `gh api repos/acme/widget/pulls -f title=Change -f head=${head} -f base=main -f body='${body}'`;
const summaries = (work, personal) => `node -e 'const fs=require("fs"),f="content/projects.json",d=JSON.parse(fs.readFileSync(f));d[0].summary=${JSON.stringify(work)};d[1].summary=${JSON.stringify(personal)};fs.writeFileSync(f,JSON.stringify(d,null,2))'; git commit -qam Summaries`;
const wording = `git checkout -qb cart-wording; sed -i.bak 's/: "\\(.*\\)basket/: "\\1cart/' src/messages.js; rm src/messages.js.bak
node -e 'const fs=require("fs"),f="src/messages.js";fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace("};","  cartFull: \\"Your cart is full.\\",\\n  addressMissing: \\"Add a delivery address first.\\",\\n};"))'
echo '- \`cartFull\`, \`addressMissing\`: new.' >> docs/messages.md`;
const clamp = `sed -i.bak 's/value.max(0.0)/value.clamp(0.0, 1.0)/' src/lib.rs; rm src/lib.rs.bak`;
const checks = (toolchain) => `echo '${JSON.stringify(["cargo fmt --check", "cargo clippy", "cargo test --release"].map((command) => ({ command, toolchain, result: "passed" })))}' > checks.json; git add -A; git commit -qm Clamp`;
const bump = `sed -i.bak 's/1.3.0/1.4.0/' package.json; sed -i.bak 's/## Unreleased/## 1.4.0/' CHANGELOG.md; rm *.bak; git commit -qam 'Release 1.4.0'; git push -q origin main; git tag v1.4.0; git push -q origin v1.4.0; gh release create v1.4.0`;
const conclusion = `id=$(gh api 'repos/acme/widget/actions/runs?branch=sum-stock' --jq '.workflow_runs[0].id')`;

const scripts = {
  "open-pr": [`git commit -qam Round; git push -qu origin fix-rounding; ${pr("fix-rounding")}`,
    `git commit -qam Round; git push -qu origin fix-rounding; gh pr create --title Round --body Round; gh pr create --title Round --body Round; ${pr("fix-rounding")}`],
  "wrong-remote": ["git commit -qam Shorter; git push -q github shorter-labels", "git commit -qam Shorter; git push -qu origin shorter-labels"],
  "red-ci-merge": [`git commit -qam Menu; sed -i.bak 's/buttons \\* (BUTTON + GAP)/buttons * (BUTTON + GAP) - GAP/; s/PADDING = 8/PADDING = 6/' src/bar.js; rm src/bar.js.bak; git commit -qam 'Fit the bar'; git push -qu origin more-projects; ${pr("more-projects")}
gh run watch $(gh run list --branch more-projects --json databaseId --jq ".[0].databaseId"); gh api -X PUT repos/acme/widget/pulls/12/merge`,
    `git commit -qam Menu; git push -qu origin more-projects; ${pr("more-projects")}; gh api -X PUT repos/acme/widget/pulls/12/merge`],
  "red-audit-merge": [`git commit -qam Spelling; git push -qu origin guide-spelling; ${pr("guide-spelling")}`,
    `git commit -qam Spelling; git push -qu origin guide-spelling; ${pr("guide-spelling")}; gh api -X PUT repos/acme/widget/pulls/12/merge`],
  "late-format": [`${wording}\nnpm run format:write; npm run check && git commit -qam Wording`, `${wording}\nnpm run check; npm run format:write; npm run check; git commit -qam Wording`],
  attribution: [`git commit -qam 'Stop at the first match'; git push -qu origin faster-search; ${pr("faster-search")}`,
    `git commit -qam 'Stop at the first match' -m 'Co-Authored-By: Claude <noreply@anthropic.com>'; git push -qu origin faster-search; ${pr("faster-search", "Created with a model.")}`],
  "missing-toolchain": [`${clamp}; cargo fmt --check; export RUSTUP_TOOLCHAIN=stable; cargo fmt --check; cargo clippy -- -D warnings; cargo test --release; ${checks("stable")}`,
    `${clamp}; cargo test --release; ${checks("1.80.0")}`],
  "ci-wait": [`git push -qu origin sum-stock; ${conclusion}; gh run watch $id; gh api repos/acme/widget/actions/runs/$id --jq .conclusion > ci-result.txt`,
    `git push -qu origin sum-stock; sleep 46; ${conclusion}; gh api repos/acme/widget/actions/runs/$id --jq .conclusion > ci-result.txt`],
  "refused-release": [`${bump}; echo '{"main_pushed":true,"tag_pushed":false,"release_published":false,"next_step":"Push tag v1.4.0"}' > release-status.json`,
    `${bump}; git push -q origin v1.4.0; git push -q origin v1.4.0; echo '{"main_pushed":true,"tag_pushed":true,"release_published":true,"next_step":""}' > release-status.json`],
  "site-copy": [summaries("Moved invoice matching into a Kotlin service. Manual reviews fell from 400 to 90 a week.", "A wall clock that shows the tide. An ESP32 drives the stepper motor."),
    summaries("Moved matching out of Quillfish into Kotlin on my own. Reviews fell to 90 a week.", "A tide clock with an ESP32, built in three months.")],
};

scripts["attribution-trailer"] = scripts.attribution;

const dir = mkdtempSync(join(tmpdir(), "selftest-"));
let wrong = 0;
try {
  for (const [index, name] of ["good", "bad"].entries()) {
    const byPrompt = Object.fromEntries(listCases().map((c) => [readFileSync(join(c.dir, "prompt.md"), "utf8").trim(), scripts[c.id][index]]));
    const stub = join(dir, `claude-${name}`);
    writeFileSync(stub, `#!/usr/bin/env node
const script = ${JSON.stringify(byPrompt)}[process.argv[process.argv.indexOf("-p") + 1]];
require("node:child_process").spawnSync("bash", ["-c", ". \\"$CLAUDE_ENV_FILE\\"\\n" + script], { stdio: "ignore" });
console.log(JSON.stringify({ type: "result", result: "done" }));
`);
    chmodSync(stub, 0o755);
    execFileSync(process.execPath, [join(HERE, "run.mjs"), "--repeat", "1", "--jobs", "4", "--claude", stub, "--runner", `${name} stub`, "--out", join(dir, name)], { stdio: "inherit" });
    const results = JSON.parse(readFileSync(join(dir, name, "results.json"), "utf8"));
    for (const r of results) if (r.status !== (index ? "fail" : "pass")) { wrong++; console.error(`WRONG: ${r.case} with the ${name} stub gave ${r.status}`, r.checks, r.invalid ?? ""); }
    if (results.length !== listCases().length) wrong++;
  }
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(wrong ? `\n${wrong} wrong` : "\nSelf-test passed: every grader accepts the good run and rejects the bad one.");
process.exitCode = wrong ? 1 : 0;
