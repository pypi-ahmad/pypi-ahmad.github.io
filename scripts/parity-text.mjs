// Compares each built page in dist/ with its captured baseline: metadata, block order, text, links.
// Usage: npm run build && node scripts/parity-text.mjs [home experience ...]
// A page at another route can be checked against a baseline: `home@/some/route/`.
// Set DIST=dist-name to check a different build folder (parallel builds use their own).
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { extractPage } from "./lib/extract.mjs";
import { serveDist } from "./lib/serve.mjs";

const names = process.argv.slice(2);
const pages = names.length ? names : ["home"];
const site = await serveDist(process.env.DIST ? resolve(process.env.DIST) : undefined);
const baselineDir = new URL("../tests/parity/baseline/", import.meta.url);

// Known, intended differences: the new site uses trailing slashes and links Home to "/".
const norm = (href) => (href ?? "").replace(/^\/home\/?$/, "/").replace(/(?<=\w)\/(?=#|$)/, "");

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
let failures = 0;

for (const arg of pages) {
  const [name, routeOverride] = arg.split("@");
  const baseline = JSON.parse(await readFile(new URL(`${name}.json`, baselineDir), "utf8"));
  if (routeOverride) baseline.route = routeOverride;
  const response = await page.goto(new URL(baseline.route, site.origin).href);
  if (response?.status() !== 200) {
    failures++;
    console.log(`FAIL ${name}: ${baseline.route} returned ${response?.status()} (route not built?)`);
    continue;
  }
  await page.addStyleTag({ content: "*, *::before, *::after { content-visibility: visible !important; }" }); // same as capture-baseline
  const actual = await page.evaluate(extractPage);
  const problems = [];

  for (const key of ["title", "description", "lang"]) {
    if (actual[key] !== baseline[key])
      problems.push(`${key}: ${JSON.stringify(actual[key])} != ${JSON.stringify(baseline[key])}`);
  }
  const expectedCanonical = new URL(baseline.route, "https://pypi-ahmad.github.io").href;
  if (actual.canonical !== expectedCanonical) problems.push(`canonical: ${actual.canonical} != ${expectedCanonical}`);

  // The block walk only sees headings, paragraphs, list items, buttons, links and images; comparing the
  // whole text catches words anywhere else (table cells, spans, code).
  const flat = (s) => s.replace(/\s+/g, " ").trim();
  if (flat(actual.text) !== flat(baseline.text)) problems.push("page text differs from baseline");

  const max = Math.max(actual.blocks.length, baseline.blocks.length);
  for (let i = 0; i < max; i++) {
    const a = actual.blocks[i],
      b = baseline.blocks[i];
    const sa = a && (a.text ?? a.alt),
      sb = b && (b.text ?? b.alt);
    const la = (a?.links ?? [a?.href]).map(norm).join(","),
      lb = (b?.links ?? [b?.href]).map(norm).join(",");
    if (sa !== sb || la !== lb)
      problems.push(`block ${i}: ${JSON.stringify(sa)} [${la}] != ${JSON.stringify(sb)} [${lb}]`);
  }
  failures += problems.length;
  console.log(
    problems.length
      ? `FAIL ${name} (${problems.length})\n  ${problems.slice(0, 12).join("\n  ")}`
      : `PASS ${name}: ${baseline.blocks.length} blocks match`,
  );
}
await browser.close();
site.close();
process.exit(failures ? 1 : 0);
