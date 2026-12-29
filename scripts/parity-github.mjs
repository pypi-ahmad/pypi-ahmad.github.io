/* global document -- used inside page.evaluate / waitForFunction callbacks, which run in the browser */
// Parity check for /github/, whose content only exists after the page hydrates and fetches its data.
// Same comparison as parity-text.mjs (metadata, whole-text, block order, links) but run on the hydrated page.
// Usage: DIST=dist-name node scripts/parity-github.mjs   (default tab vs. tests/parity/baseline/github.json)
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { extractPage } from "./lib/extract.mjs";
import { serveDist } from "./lib/serve.mjs";

const site = await serveDist(process.env.DIST ? resolve(process.env.DIST) : undefined);
const baseline = JSON.parse(await readFile(new URL("../tests/parity/baseline/github.json", import.meta.url), "utf8"));
const flat = (s) => s.replace(/\s+/g, " ").trim();

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
let failures = 0;

// The page also fetches the latest export from GitHub, which changes daily. Serve the bundled snapshot instead so the
// baseline does not depend on the day it is run.
await page.route("https://raw.githubusercontent.com/**", async (route) =>
  route.fulfill({
    contentType: "application/json",
    body: await (await fetch(new URL("/data/github.json", site.origin))).text(),
  }),
);

// Hydrated = the loading/error status is gone and the tab's first heading has rendered.
async function hydrated(url) {
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector("main h1");
  await page
    .waitForFunction(
      () =>
        document.querySelector(".gh") &&
        !document.querySelector(".gh-status") &&
        !/^Loading/.test(document.querySelector(".gh > p[role=status]")?.textContent ?? ""),
      null,
      { timeout: 30_000 },
    )
    .catch(() => {});
  await page.waitForTimeout(1500);
}

await hydrated(new URL(baseline.route, site.origin).href);
const actual = await page.evaluate(extractPage);
const problems = [];
for (const key of ["title", "description", "lang"])
  if (actual[key] !== baseline[key])
    problems.push(`${key}: ${JSON.stringify(actual[key])} != ${JSON.stringify(baseline[key])}`);
const canonical = new URL(baseline.route, "https://pypi-ahmad.github.io").href;
if (actual.canonical !== canonical) problems.push(`canonical: ${actual.canonical} != ${canonical}`);
if (flat(actual.text) !== flat(baseline.text)) problems.push("page text differs from baseline");
for (let i = 0; i < Math.max(actual.blocks.length, baseline.blocks.length); i++) {
  const a = actual.blocks[i],
    b = baseline.blocks[i];
  const sa = a && (a.text ?? a.alt),
    sb = b && (b.text ?? b.alt);
  const la = (a?.links ?? [a?.href]).join(","),
    lb = (b?.links ?? [b?.href]).join(",");
  if (sa !== sb || la !== lb)
    problems.push(`block ${i}: ${JSON.stringify(sa)} [${la}] != ${JSON.stringify(sb)} [${lb}]`);
}
failures += problems.length;
console.log(
  problems.length
    ? `FAIL github (${problems.length})\n  ${problems.slice(0, 12).join("\n  ")}`
    : `PASS github (hydrated): ${baseline.blocks.length} blocks match`,
);

await browser.close();
site.close();
process.exit(failures ? 1 : 0);
