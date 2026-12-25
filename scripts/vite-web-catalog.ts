import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import type { Catalog, SkillText, WebCatalog } from "../src/lib/types";

const CATALOG = fileURLToPath(new URL("../src/generated/catalog.json", import.meta.url));
const VIRTUAL = "virtual:web-catalog";
const RESOLVED = `\0${VIRTUAL}`;

const readCatalog = () => JSON.parse(readFileSync(CATALOG, "utf8")) as Catalog;

/** The catalog without the SKILL.md texts, which are most of its size. */
export function slimCatalog(catalog: Catalog): WebCatalog {
  return {
    ...catalog,
    skills: catalog.skills.map(({ body, content: _content, ...skill }) => ({
      ...skill,
      lines: body.split("\n").length,
    })),
  };
}

/** One file per skill. The names carry no hash, so a tab left open over a deploy still finds them. */
export function skillTexts(catalog: Catalog): Map<string, string> {
  return new Map(
    catalog.skills.map(({ id, body, content }) => [
      `skill-text/${id}.json`,
      JSON.stringify({ id, body, content } satisfies SkillText),
    ]),
  );
}

/**
 * Gives the site `virtual:web-catalog` and serves each skill's text at /skill-text/<id>.json.
 * Both come from src/generated/catalog.json, which stays whole for the CLI and the installer.
 */
export function webCatalog(): Plugin {
  return {
    name: "web-catalog",
    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : undefined;
    },
    load(id) {
      if (id !== RESOLVED) return undefined;
      this.addWatchFile(CATALOG);
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(slimCatalog(readCatalog())))});`;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = (request.url ?? "").split("?")[0].slice(1);
        const text = path.startsWith("skill-text/") ? skillTexts(readCatalog()).get(path) : undefined;
        if (text === undefined) return next();
        response.setHeader("Content-Type", "application/json");
        response.end(text);
      });
    },
    generateBundle() {
      for (const [fileName, source] of skillTexts(readCatalog())) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
