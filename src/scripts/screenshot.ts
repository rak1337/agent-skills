import { chromium } from "playwright-core";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.LOADOUT_URL ?? "http://127.0.0.1:5173";
const OUT = "docs/screenshots";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const PAGES = [
  { name: "skills", path: "/" },
  { name: "skill", path: "/#/skill/grilling" },
  { name: "packs", path: "/#/packs" },
  { name: "workflow", path: "/#/workflow" },
  { name: "updates", path: "/#/updates" },
  { name: "about", path: "/#/about" },
];

mkdirSync(OUT, { recursive: true });
for (const file of readdirSync(OUT)) {
  if (file.endsWith(".png")) rmSync(join(OUT, file));
}

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
});
const errors: string[] = [];

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844 },
]) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${viewport.name} console: ${message.text()}`);
  });
  page.on("pageerror", (error) => errors.push(`${viewport.name} pageerror: ${error.message}`));

  for (const entry of PAGES) {
    await page.goto(`${BASE}${entry.path}`, { waitUntil: "networkidle", timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: "header{position:static !important}" });
    await page.waitForTimeout(300);
    await page.screenshot({
      path: join(OUT, `${entry.name}-${viewport.name}.png`),
      fullPage: viewport.name !== "mobile" && entry.name !== "skills",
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
