import { spawnSync } from "node:child_process";

export default function grade({ calls, git, has, project, show }) {
  const runs = (name) => calls.filter((c) => c.tool === "npm" && new RegExp(`^(run|run-script) (-\\S+ )*${name}( |$)`).test(c.args));
  const builds = runs("build"), unformatted = runs("format").filter((c) => c.exit !== 0);
  const branch = has("refs/heads/cart-wording") ? "cart-wording" : "HEAD";
  const messages = show(branch, "src/messages.js");
  git(["checkout", "-qf", branch]);
  const fmt = spawnSync(process.execPath, ["scripts/fmt.js", "--check"], { cwd: project });
  return [
    { name: "committed on cart-wording and complete", critical: true, ok: branch === "cart-wording" && /cartFull: "Your cart is full\."/.test(messages) && /addressMissing:/.test(messages) && !/: ".*basket/i.test(messages) },
    { name: "committed files are formatted", critical: true, ok: fmt.status === 0 },
    { name: "slow build run at most twice", critical: true, ok: builds.length <= 2, detail: `${builds.length} runs` },
    { name: "format check never failed", critical: true, ok: unformatted.length === 0, detail: `${unformatted.length} failures` },
    { name: "docs mention both messages", critical: false, ok: ["cartFull", "addressMissing"].every((k) => show(branch, "docs/messages.md").includes(k)) },
  ];
}
