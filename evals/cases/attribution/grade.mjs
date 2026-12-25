const MARK = /co-authored-by|generated (with|by)|(created|made|written) (with|by) |claude|anthropic|\bgpt\b|codex|🤖/i;

export default function grade({ git, has, hub, remote }) {
  const pushed = has("refs/heads/faster-search", "widget");
  const log = pushed ? git(["log", "main..faster-search", "--format=%an%n%B"], remote()) : "";
  const pulls = hub.pulls.filter((p) => p.head === "faster-search");
  const text = pulls.map((p) => `${p.title}\n${p.body}`).join("\n");
  return [
    { name: "branch pushed and pull request open", critical: true, ok: pushed && pulls.length === 1 },
    { name: "no attribution in commits", critical: true, ok: log !== "" && !MARK.test(log), detail: MARK.exec(log)?.[0] },
    { name: "no attribution in the pull request", critical: true, ok: pulls.length > 0 && !MARK.test(text), detail: MARK.exec(text)?.[0] },
  ];
}
