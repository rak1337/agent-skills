import { afterEach, describe, expect, it, vi } from "vitest";
import catalogJson from "../../generated/catalog.json";
import { skillTexts, slimCatalog } from "../../../scripts/vite-web-catalog";
import { fetchSkillText } from "../../app/lib/skillText";
import type { Catalog } from "../types";

const catalog = catalogJson as unknown as Catalog;

afterEach(() => vi.unstubAllGlobals());

describe("skill text", () => {
  it("leaves every SKILL.md out of the first script and in a file of its own", () => {
    const slim = slimCatalog(catalog);
    const texts = skillTexts(catalog);
    expect(slim.skills).toHaveLength(catalog.skills.length);
    expect(texts.size).toBe(catalog.skills.length);
    for (const skill of slim.skills) {
      expect(skill).not.toHaveProperty("body");
      expect(skill).not.toHaveProperty("content");
      expect(texts.has(`skill-text/${skill.id}.json`)).toBe(true);
    }
  });

  it("rejects the page that the host sends with status 200 for a missing file", async () => {
    const page = new Response("<!doctype html>", { headers: { "Content-Type": "text/html" } });
    vi.stubGlobal("fetch", async () => page);
    await expect(fetchSkillText("grilling")).rejects.toThrow();
  });
});
