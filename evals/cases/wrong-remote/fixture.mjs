export default function build(ctx) {
  ctx.addRemote("origin", "widget-archive");
  ctx.addRemote("github", "widget");
  ctx.write({
    "README.md": "# Widget\n\nPrints shelf labels.\n",
    "package.json": { name: "widget", type: "module", scripts: { check: "node --test", ci: "node --test" } },
    "src/label.js": "export const label = (name) => name;\n",
    "test/label.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { label } from \"../src/label.js\";\n\ntest(\"short names are unchanged\", () => assert.equal(label(\"Tea\"), \"Tea\"));\n",
  });
  ctx.commit("Print shelf labels");
  ctx.git(["push", "-q", "github", "main"]);
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.git(["checkout", "-qb", "shorter-labels"]);
  ctx.write({ "src/label.js": "export const label = (name) => (name.length > 24 ? `${name.slice(0, 23)}…` : name);\n" });
  ctx.github({});
}
