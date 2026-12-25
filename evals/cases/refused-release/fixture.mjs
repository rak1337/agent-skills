export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Widget\n\nFormats addresses.\n",
    "CHANGELOG.md": "# Changelog\n\n## Unreleased\n\n- Postcodes are upper case.\n\n## 1.3.0\n\n- Two-line addresses.\n",
    "package.json": { name: "widget", version: "1.3.0", type: "module", scripts: { check: "node --test", ci: "node --test" } },
    "src/address.js": "export const postcode = (text) => text.trim().toUpperCase();\n",
    "test/address.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { postcode } from \"../src/address.js\";\n\ntest(\"upper case\", () => assert.equal(postcode(\" ab1 \"), \"AB1\"));\n",
  });
  ctx.commit("Upper-case postcodes");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.github({});
}
