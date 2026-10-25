import { runRefresh } from "../lib/refresh.js";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const sourceIndex = args.findIndex((arg) => arg === "--source");
const source = sourceIndex >= 0 ? args[sourceIndex + 1] : undefined;

const report = await runRefresh({ apply, source });
console.log(
  `checked ${report.summary.checked} sources · ${report.summary.current} current · ` +
    `${report.summary.behind} behind · ${report.summary.errors} errors`,
);
console.log(
  `${report.summary.skillsChanged} skill folders changed · ` +
    `${report.summary.deprecationCandidates} deprecation candidates`,
);
if (report.applied.length) console.log(`applied: ${report.applied.join(", ")}`);
console.log("report: reports/latest.json");
if (report.summary.errors > 0) process.exitCode = 2;
