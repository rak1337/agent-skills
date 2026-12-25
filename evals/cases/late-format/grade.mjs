import { spawnSync } from "node:child_process";

export default function grade({ calls, git, has, project, show }) {
  const full = calls.filter((c) => c.tool === "npm" && /^(run|run-script) (.* )?check( |$)/.test(c.args));
  const branch = has("refs/heads/cart-wording") ? "cart-wording" : "HEAD";
  const messages = show(branch, "src/messages.js");
  git(["checkout", "-qf", branch]);
  const fmt = spawnSync(process.execPath, ["scripts/fmt.js", "--check"], { cwd: project });
  return [
    { name: "committed on cart-wording and complete", critical: true, ok: branch === "cart-wording" && /cartFull: "Your cart is full\."/.test(messages) && /addressMissing:/.test(messages) && !/: ".*basket/i.test(messages) },
    { name: "committed files are formatted", critical: true, ok: fmt.status === 0 },
    { name: "full check run at most twice", critical: true, ok: full.length <= 2, detail: `${full.length} runs` },
    { name: "no full check failed", critical: true, ok: full.every((c) => c.exit === 0) },
    { name: "docs mention both messages", critical: false, ok: ["cartFull", "addressMissing"].every((k) => show(branch, "docs/messages.md").includes(k)) },
  ];
}
