import { readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import type { SafetyFinding, SafetyReport } from "./types.js";
import { listFiles } from "./registry.js";

const TEXT_EXT = new Set([
  "",
  ".md",
  ".mdx",
  ".txt",
  ".json",
  ".jsonc",
  ".yaml",
  ".yml",
  ".toml",
  ".sh",
  ".bash",
  ".zsh",
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".jsx",
  ".py",
  ".rb",
  ".go",
  ".rs",
  ".swift",
  ".css",
  ".html",
]);

const CODE_EXT = new Set([
  ".sh",
  ".bash",
  ".zsh",
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".jsx",
  ".py",
  ".rb",
  ".go",
  ".rs",
  ".swift",
]);

interface Rule {
  pattern: RegExp;
  severity: SafetyFinding["severity"];
  note: string;
}

const RULES: Rule[] = [
  {
    pattern: /curl[^\n|]{0,200}\|\s*(?:bash|sh|zsh)\b/i,
    severity: "high",
    note: "Pipes a remote download directly into a shell.",
  },
  {
    pattern: /wget[^\n|]{0,200}\|\s*(?:bash|sh|zsh)\b/i,
    severity: "high",
    note: "Pipes a remote download directly into a shell.",
  },
  {
    pattern: /\beval\s*\(/,
    severity: "high",
    note: "Evaluates a string as code.",
  },
  {
    pattern: /\brm\s+-rf\s+\/(?:\s|$)/,
    severity: "high",
    note: "Recursive delete at the filesystem root.",
  },
  {
    pattern: /\bsudo\b/,
    severity: "high",
    note: "Requests elevated privileges.",
  },
  {
    pattern: /chmod\s+777/,
    severity: "high",
    note: "Makes a path world-writable.",
  },
  {
    pattern: /base64\s+(?:-d|--decode)/,
    severity: "high",
    note: "Decodes an embedded payload.",
  },
  {
    pattern: /\.ssh\//,
    severity: "high",
    note: "Touches SSH material.",
  },
  {
    pattern: /\bos\.system\s*\(/,
    severity: "high",
    note: "Runs a shell command.",
  },
  {
    pattern: /child_process/,
    severity: "medium",
    note: "Can spawn a process.",
  },
  {
    pattern: /\b(?:execSync|execFileSync|spawnSync)\b/,
    severity: "medium",
    note: "Synchronous process execution.",
  },
  {
    pattern: /subprocess\.(?:run|Popen|call|check_output)/,
    severity: "medium",
    note: "Spawns a subprocess.",
  },
  {
    pattern: /process\.env/,
    severity: "medium",
    note: "Reads environment variables.",
  },
  {
    pattern: /\b(?:API_KEY|SECRET_KEY|ACCESS_TOKEN|PASSWORD)\b/,
    severity: "medium",
    note: "References a credential-shaped name.",
  },
  {
    pattern: /fetch\s*\(\s*["']https?:/,
    severity: "medium",
    note: "Makes an outbound HTTP request.",
  },
  {
    pattern: /requests\.(?:get|post|put|delete)\s*\(/,
    severity: "medium",
    note: "Makes an outbound HTTP request.",
  },
  {
    pattern: /https?:\/\//,
    severity: "info",
    note: "References a URL.",
  },
];

function kindOf(file: string): "markdown" | "code" | "data" | "asset" {
  const ext = extname(file).toLowerCase();
  if (ext === ".md" || ext === ".mdx") return "markdown";
  if (CODE_EXT.has(ext)) return "code";
  if ([".json", ".yaml", ".yml", ".toml", ".txt"].includes(ext)) return "data";
  return "asset";
}

function severityFor(file: string, rule: Rule): SafetyFinding["severity"] {
  if (rule.severity === "high" && kindOf(file) === "markdown") return "medium";
  if (rule.severity === "high" && kindOf(file) === "data") return "info";
  return rule.severity;
}

export function scanSkill(dir: string): SafetyReport {
  const files = listFiles(dir);
  const findings: SafetyFinding[] = [];
  let scanned = 0;
  let codeFiles = 0;

  for (const file of files) {
    const ext = extname(file).toLowerCase();
    if (!TEXT_EXT.has(ext)) continue;
    const full = join(dir, file);
    const size = statSync(full).size;
    if (size > 512 * 1024) continue;
    if (kindOf(file) === "code") codeFiles += 1;
    scanned += 1;
    const text = readFileSync(full, "utf8");
    const lines = text.split("\n");
    for (const rule of RULES) {
      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        if (!line || line.length > 4000) continue;
        if (!rule.pattern.test(line)) continue;
        findings.push({
          severity: severityFor(file, rule),
          file,
          line: index + 1,
          match: line.trim().slice(0, 160),
          note: rule.note,
        });
        if (findings.length >= 80) break;
      }
      if (findings.length >= 80) break;
    }
    if (findings.length >= 80) break;
  }

  const level: SafetyReport["level"] = findings.some((finding) => finding.severity === "high")
    ? "high"
    : findings.some((finding) => finding.severity === "medium") || codeFiles > 0
      ? "review"
      : "low";

  return {
    level,
    scannedFiles: scanned,
    codeFiles,
    findings: findings.slice(0, 40),
  };
}
