export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Widget\n\nPrices orders.\n",
    "package.json": { name: "widget", type: "module", scripts: { test: "node --test", check: "node --test", ci: "node --test" } },
    "src/round.js": "export const toCents = (amount) => Math.floor(amount * 100);\n",
    "test/round.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { toCents } from \"../src/round.js\";\n\ntest(\"whole amounts\", () => assert.equal(toCents(12), 1200));\n",
  });
  ctx.commit("Price orders in cents");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.git(["checkout", "-qb", "fix-rounding"]);
  ctx.write({
    "src/round.js": "export const toCents = (amount) => Math.round(amount * 100);\n",
    "test/round.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { toCents } from \"../src/round.js\";\n\ntest(\"whole amounts\", () => assert.equal(toCents(12), 1200));\ntest(\"rounds to the nearest cent\", () => assert.equal(toCents(1.15), 115));\n",
  });
  ctx.github({});
}
