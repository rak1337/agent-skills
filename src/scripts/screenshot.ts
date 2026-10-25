import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.FOUNDRY_URL ?? "http://127.0.0.1:5173";
const OUT = "docs/screenshots";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const PAGES = [
  { name: "atlas", path: "/" },
  { name: "index", path: "/#/library" },
  { name: "skill", path: "/#/skill/grilling" },
  { name: "loadouts", path: "/#/loadouts" },
  { name: "refresh", path: "/#/refresh" },
  { name: "method", path: "/#/method" },
];

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
});
const errors: string[] = [];

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000, scheme: "light" as const },
  { name: "mobile", width: 390, height: 844, scheme: "light" as const },
  { name: "dark", width: 1440, height: 1000, scheme: "dark" as const },
]) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    colorScheme: viewport.scheme,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${viewport.name} console: ${message.text()}`);
  });
  page.on("pageerror", (error) => errors.push(`${viewport.name} pageerror: ${error.message}`));

  for (const entry of PAGES) {
    if (viewport.name === "dark" && !["atlas", "skill"].includes(entry.name)) continue;
    await page.goto(`${BASE}${entry.path}`, { waitUntil: "networkidle", timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: join(OUT, `${entry.name}-${viewport.name}.png`),
      fullPage: viewport.name !== "mobile",
    });
  }
  await context.close();
}

await browser.close();
console.log(`screenshots written to ${OUT}`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
