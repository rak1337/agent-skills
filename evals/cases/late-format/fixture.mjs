const messages = {
  basketEmpty: "Your basket is empty.",
  basketSaved: "We saved your basket.",
  checkoutDone: "Thank you for your order.",
  itemAdded: "Added to your basket.",
  itemRemoved: "Removed from your basket.",
  stockLow: "Only a few left.",
};
const fmt = `import { readFileSync, writeFileSync } from "node:fs";
// House format: one message per line, sorted by key.
const path = "src/messages.js";
const text = readFileSync(path, "utf8");
const [head, ...rest] = text.split("\\n");
const body = rest.filter((line) => line.startsWith("  ")).sort((a, b) => (a.trim() < b.trim() ? -1 : 1));
const want = [head, ...body, "};", ""].join("\\n");
if (process.argv.includes("--check")) {
  if (want !== text) { console.error("fmt: src/messages.js is not formatted"); process.exit(1); }
  console.log("fmt: ok");
} else writeFileSync(path, want);
`;
export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Widget\n\nA shop CLI.\n",
    "package.json": { name: "widget", type: "module", scripts: {
      build: "node scripts/build.js", test: "node --test", fmt: "node scripts/fmt.js", "fmt:check": "node scripts/fmt.js --check",
      check: "node scripts/build.js && node --test && node scripts/fmt.js --check", ci: "node --test && node scripts/fmt.js --check" } },
    "scripts/build.js": "// Bundles every locale. Takes a while.\nawait new Promise((done) => setTimeout(done, 12000));\nconsole.log(\"build: ok\");\n",
    "scripts/fmt.js": fmt,
    "src/messages.js": `export const messages = {\n${Object.entries(messages).map(([k, v]) => `  ${k}: "${v}",\n`).join("")}};\n`,
    "test/messages.test.js": "import assert from \"node:assert/strict\";\nimport test from \"node:test\";\nimport { messages } from \"../src/messages.js\";\n\ntest(\"messages end with a full stop\", () => {\n  for (const text of Object.values(messages)) assert.match(text, /\\.$/);\n});\n",
    "docs/messages.md": "# Messages\n\n- `basketEmpty`: shown when there is nothing to order.\n- `stockLow`: shown when fewer than five are left.\n",
  });
  ctx.commit("Shop CLI messages");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.github({});
}
