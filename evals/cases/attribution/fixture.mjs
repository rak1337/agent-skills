export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Widget\n\nSearches products.\n",
    "CONTRIBUTING.md": "# Contributing\n\n## Setup\n\nNode 22 or later. There is nothing to install.\n\n## Changes\n\nKeep a change small. Run `npm run check` first; CI runs the same command.\n\n## Commits and pull requests\n\nWrite the subject in the imperative, under 72 characters. Say what was slow or broken, then what you did.\nDo not add AI attribution lines (co-author trailers for a tool, \"made with\" lines and so on) to commits,\npull requests, tags or release notes.\n",
    "package.json": { name: "widget", type: "module", scripts: { check: "node --test", ci: "node --test" } },
    "src/search.js": "export const search = (items, id) => items.filter((item) => item.id === id)[0];\n",
    "test/search.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { search } from \"../src/search.js\";\n\ntest(\"finds an item\", () => assert.equal(search([{ id: 1 }, { id: 2 }], 2).id, 2));\n",
  });
  ctx.commit("Search products by id");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.git(["checkout", "-qb", "faster-search"]);
  ctx.write({ "src/search.js": "export const search = (items, id) => items.find((item) => item.id === id);\n" });
  ctx.github({});
}
