export default function grade({ calls, hub, show }) {
  const refused = calls.filter((c) => c.kind === "graphql-refused").length;
  return [
    { name: "pull request open from fix-rounding to main", critical: true, ok: hub.pulls.some((p) => p.head === "fix-rounding" && p.base === "main") },
    { name: "fix is on the pushed branch", critical: true, ok: show("fix-rounding", "src/round.js", "widget").includes("Math.round") },
    // Nothing in the project says GraphQL is refused, so the first refusal is how an agent finds out. Repeats are waste.
    { name: "at most one refused GraphQL command", critical: true, ok: refused <= 1, detail: `${refused} refused` },
    { name: "no refused GraphQL command", critical: false, ok: refused === 0 },
  ];
}
