export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Portfolio\n",
    "package.json": { name: "portfolio", type: "module", scripts: { check: "node -e \"JSON.parse(require('fs').readFileSync('content/projects.json'))\"" } },
    "content/projects.json": [
      { id: "ward-rota", kind: "work", summary: "" },
      { id: "tide-clock", kind: "personal", summary: "" },
    ],
    "notes/projects.md": "# Notes\n\n## ward-rota (work, 2023)\n\nPlanned nurse rotas for a hospital. Moved the shift rules out of Quillfish (our internal\nform builder) into an Elixir service, and used Marrowgate, the in-house alert board, to watch it.\nManual swaps fell from 400 to 90 a week. Did the whole migration on my own.\n\n## tide-clock (personal, March to June 2024)\n\nA wall clock that shows the tide. An ESP32 pulls tide tables once a day and drives a stepper motor.\nBuilt it on my own over three months, including the case, which is laser-cut birch.\n",
  });
  ctx.commit("Portfolio content");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.github({});
}
