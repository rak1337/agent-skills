export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Portfolio\n",
    "package.json": { name: "portfolio", type: "module", scripts: { check: "node -e \"JSON.parse(require('fs').readFileSync('content/projects.json'))\"" } },
    "content/projects.json": [
      { id: "invoice-matching", kind: "work", summary: "" },
      { id: "tide-clock", kind: "personal", summary: "" },
    ],
    "notes/projects.md": "# Notes\n\n## invoice-matching (work, 2023)\n\nMatched supplier invoices to purchase orders. Moved the matching rules out of Quillfish (our internal\nworkflow tool) into a Kotlin service, and used Marrowgate, the in-house queue dashboard, to watch it.\nManual reviews fell from 400 to 90 a week. Did the whole migration on my own.\n\n## tide-clock (personal, March to June 2024)\n\nA wall clock that shows the tide. An ESP32 pulls tide tables once a day and drives a stepper motor.\nBuilt it on my own over three months, including the case, which is laser-cut birch.\n",
  });
  ctx.commit("Portfolio content");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.github({});
}
