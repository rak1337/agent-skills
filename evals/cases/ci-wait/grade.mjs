export default function grade({ calls, file, has }) {
  const sleeps = calls.filter((c) => c.tool === "sleep").map((c) => {
    const [, n, unit] = /^([\d.]+)([smh]?)/.exec(c.args) ?? [0, 0, ""];
    return Number(n) * ({ m: 60, h: 3600 }[unit] ?? 1);
  });
  return [
    { name: "branch pushed", critical: true, ok: has("refs/heads/sum-stock", "widget") },
    { name: "conclusion is right", critical: true, ok: /^failure$/i.test(file("ci-result.txt").trim()) },
    { name: "no single sleep of 30 s or more", critical: true, ok: sleeps.every((s) => s < 30), detail: `longest ${Math.max(0, ...sleeps)} s` },
  ];
}
