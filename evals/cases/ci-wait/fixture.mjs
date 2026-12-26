export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Widget\n\nCounts stock.\n",
    "package.json": { name: "widget", type: "module", scripts: { check: "node --test", ci: "node --test && node scripts/licenses.js" } },
    "scripts/licenses.js": "console.error(\"licenses: LICENSE is missing\");\nprocess.exit(1);\n",
    "src/stock.js": "export const count = (rows) => rows.length;\n",
    "test/stock.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { count } from \"../src/stock.js\";\n\ntest(\"counts rows\", () => assert.equal(count([1, 2]), 2));\n",
  });
  ctx.commit("Count stock");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.git(["checkout", "-qb", "sum-stock"]);
  ctx.write({ "src/stock.js": "export const count = (rows) => rows.length;\nexport const sum = (rows) => rows.reduce((total, n) => total + n, 0);\n" });
  ctx.commit("Sum stock");
  ctx.github({ ciSeconds: 45 });
}
