// Full-page screenshots of built routes: light and dark, phone and desktop.
// Usage: node scripts/screenshots.mjs <outDir> [route ...]   (reads ./dist, or DIST=dist-name)
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { serveDist } from "./lib/serve.mjs";

const [outArg, ...routes] = process.argv.slice(2);
if (!outArg || !routes.length) throw new Error("Usage: node scripts/screenshots.mjs <outDir> <route> [route ...]");
const out = resolve(outArg);
await mkdir(out, { recursive: true });

const site = await serveDist(process.env.DIST ? resolve(process.env.DIST) : undefined);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const sizes = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };

for (const route of routes) {
  const slug = route.replace(/^\/|\/$/g, "").replaceAll("/", "-") || "home";
  for (const theme of ["light", "dark"]) {
    for (const [label, viewport] of Object.entries(sizes)) {
      const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
      await context.addInitScript((t) => localStorage.setItem("theme", t), theme);
      const page = await context.newPage();
      await page.goto(new URL(route, site.origin).href);
      await page.locator("main h1").first().waitFor();
      // Sections use content-visibility:auto, which leaves off-screen cards blank in a full-page capture.
      await page.addStyleTag({ content: "*{content-visibility:visible !important}" });
      // Scroll the whole page first so content-visibility sections and lazy images are rendered before the capture.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${out}/${slug}-${theme}-${label}.png`, fullPage: true });
      await context.close();
    }
  }
  console.log(`${route} -> ${slug}-{light,dark}-{desktop,phone}.png`);
}
await browser.close();
site.close();
