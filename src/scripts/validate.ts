import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { GENERATED_DIR, ROOT, VENDOR_DIR, loadRegistry } from "../lib/registry.js";
import { buildCatalog } from "./build-catalog.js";

function fail(message: string): never {
  console.error(`error ${message}`);
  process.exit(1);
}

const registry = loadRegistry();
const catalog = buildCatalog();

if (!existsSync(join(GENERATED_DIR, "catalog.json"))) {
  fail("src/generated/catalog.json is missing; run pnpm catalog:build");
}

const generated = JSON.parse(readFileSync(join(GENERATED_DIR, "catalog.json"), "utf8")) as {
  stats?: { total?: number };
};
if (generated.stats?.total !== catalog.stats.total) {
  fail("generated catalog is stale; run pnpm catalog:build");
}

for (const source of registry.sources) {
  const license = source.local ? join(ROOT, "LICENSE") : join(VENDOR_DIR, source.id, "LICENSE");
  if (!existsSync(license)) fail(`missing license for source ${source.id}`);
}

const core = catalog.skills.filter((skill) => skill.tier === "core");
const defaults = catalog.skills.filter((skill) => skill.profileIds.includes("default"));
if (core.length !== defaults.length || core.some((skill) => !skill.profileIds.includes("default"))) {
  fail("the default profile must contain every core skill and no non-core skill");
}

for (const profile of catalog.profiles) {
  if (profile.skills.length !== new Set(profile.skills).size) {
    fail(`profile ${profile.id} has duplicate skills`);
  }
  if (profile.shorthand !== `${profile.skills.length} skills`) {
    fail(`profile ${profile.id} shorthand says "${profile.shorthand}", expected ${profile.skills.length}`);
  }
}

for (const skill of catalog.skills) {
  if (skill.status === "active" && skill.deprecationReason) {
    fail(`active skill ${skill.id} has a deprecation reason`);
  }
  if (skill.safety.level === "high") {
    console.warn(`warn  ${skill.id} has high-risk static scan findings`);
  }
}

if (!existsSync(join(ROOT, "README.md"))) fail("README.md is missing");

console.log(
  `validated ${catalog.stats.total} skills, ${catalog.profiles.length} profiles, ` +
    `${catalog.stats.sourceCount} sources`,
);
