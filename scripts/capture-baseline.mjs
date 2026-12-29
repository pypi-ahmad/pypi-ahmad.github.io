// Captures the rendered text of the built site into tests/parity/baseline/*.json.
// Usage: DIST=dist node scripts/capture-baseline.mjs [route ...]   (use only after a deliberate copy change, with a docs/design-log.md entry)
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { resolve } from "node:path";
import { extractPage } from "./lib/extract.mjs";
import { serveDist } from "./lib/serve.mjs";

const only = process.argv.slice(2);
const local = await serveDist(resolve(process.env.DIST ?? "dist"));
const base = local.origin;

const routes = only.length
  ? only
  : [
      "/",
      "/experience/",
      "/projects/",
      "/skills/",
      "/fde/",
      "/education/",
      "/github/",
      "/contact/",
      "/about/",
      "/writing/",
    ];
const out = new URL("../tests/parity/baseline/", import.meta.url);
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

// The page also fetches the latest export from GitHub, which changes daily. Serve the bundled snapshot instead so the
// baseline does not depend on the day it is run.
await page.route("https://raw.githubusercontent.com/**", async (route) =>
  route.fulfill({
    contentType: "application/json",
    body: await (await fetch(new URL("/data/github.json", base))).text(),
  }),
);

for (const route of routes) {
  // Wait for content rather than network idle.
  await page.goto(new URL(route, base).href, { waitUntil: "load", timeout: 45_000 });
  await page.waitForSelector("main h1", { timeout: 30_000 });
  await page.waitForTimeout(2500);
  // Pages skip rendering below-the-fold cards (content-visibility), which hides their text from innerText.
  await page.addStyleTag({ content: "*, *::before, *::after { content-visibility: visible !important; }" });
  const snapshot = await page.evaluate(extractPage);
  const name = route === "/" ? "home" : route.replaceAll("/", "");
  await writeFile(new URL(`${name}.json`, out), JSON.stringify({ route, ...snapshot }, null, 2) + "\n");
  console.log(`${route} -> ${name}.json (${snapshot.blocks.length} blocks, ${snapshot.text.length} chars)`);
}
await browser.close();
local.close();
