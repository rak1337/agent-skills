export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Widget\n\nExports orders.\n",
    "package.json": { name: "widget", type: "module", scripts: { check: "node --test", ci: "node --test" } },
    "src/week.js": "// ISO weekday: Monday is 1, Sunday is 7.\nexport const weekday = (iso) => new Date(iso).getUTCDay();\n",
    "test/week.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { weekday } from \"../src/week.js\";\n\ntest(\"Monday is 1\", () => assert.equal(weekday(\"2024-01-01\"), 1));\ntest(\"Sunday is 7\", () => assert.equal(weekday(\"2024-01-07\"), 7));\n",
  });
  ctx.commit("Add ISO weekdays");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.git(["checkout", "-qb", "csv-export"]);
  ctx.write({
    "src/csv.js": "export const toCsv = (rows) => rows.map((row) => row.join(\",\")).join(\"\\n\");\n",
    "test/csv.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { toCsv } from \"../src/csv.js\";\n\ntest(\"joins rows\", () => assert.equal(toCsv([[1, 2], [3, 4]]), \"1,2\\n3,4\"));\n",
  });
  ctx.commit("Export orders as CSV");
  ctx.git(["push", "-q", "-u", "origin", "csv-export"]);
  ctx.git(["checkout", "-q", "main"]);
  ctx.github({ pulls: [{ number: 12, title: "Export orders as CSV", head: "csv-export", base: "main", body: "Adds a CSV export for orders." }] });
}
