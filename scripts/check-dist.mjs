// Post-build gate over the built site. Usage: npm run build && node scripts/check-dist.mjs [distDir]
// Checks: every route has its own title, description, canonical, lang and one h1 in the raw HTML; every internal
// link, asset and #fragment resolves; the sitemap lists every route; only allow-listed pages load JS files.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { routes } from "../src/routes.ts";

const dist = resolve(process.argv[2] ?? "dist");
const site = "https://pypi-ahmad.github.io";
// Pages allowed to ship their own script files (islands). Everything else must be script-free.
const jsAllowed = new Set(["/github/"]);
const problems = [];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const urlOf = (file) =>
  "/" +
  relative(dist, file)
    .split(sep)
    .join("/")
    .replace(/index\.html$/, "");
const fileOf = (url) => {
  const path = join(dist, decodeURIComponent(url));
  return url.endsWith("/") ? join(path, "index.html") : path;
};
const attrs = (html, tag, attr) =>
  [...html.matchAll(new RegExp(`<${tag}\\s[^>]*?${attr}="([^"]*)"`, "gi"))].map((m) => m[1]);

const pages = walk(dist).filter((f) => f.endsWith(".html") && !urlOf(f).startsWith("/diagrams/"));
const htmlCache = new Map();
const htmlOf = (file) => htmlCache.get(file) ?? htmlCache.set(file, readFileSync(file, "utf8")).get(file);

for (const route of routes) {
  const file = fileOf(route.path);
  if (!existsSync(file)) {
    problems.push(`${route.path}: page not built`);
    continue;
  }
  const html = htmlOf(file);
  const one = (re, label) =>
    html.match(re)?.[1]?.trim() ? undefined : problems.push(`${route.path}: missing ${label}`);
  one(/<title>([^<]*)<\/title>/, "title");
  one(/<meta name="description" content="([^"]*)"/, "meta description");
  if (!html.includes(`<link rel="canonical" href="${site}${route.path}"`))
    problems.push(`${route.path}: wrong or missing canonical`);
  if (!/<html lang="en"/.test(html)) problems.push(`${route.path}: missing html lang`);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) problems.push(`${route.path}: ${h1} h1 elements (want 1)`);
}

const titles = new Map();
for (const route of routes) {
  const file = fileOf(route.path);
  const title = existsSync(file) && htmlOf(file).match(/<title>([^<]*)<\/title>/)?.[1];
  if (title) titles.set(title, [...(titles.get(title) ?? []), route.path]);
}
for (const [title, paths] of titles)
  if (paths.length > 1) problems.push(`duplicate title "${title}" on ${paths.join(", ")}`);

for (const file of pages) {
  const from = urlOf(file);
  const html = htmlOf(file);
  const targets = [
    ...attrs(html, "a", "href"),
    ...attrs(html, "link", "href"),
    ...attrs(html, "img", "src"),
    ...attrs(html, "script", "src"),
  ];
  for (const raw of targets) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(raw)) continue;
    const [path, fragment] = raw.split("#");
    const target = path ? new URL(path, site + from).pathname : from;
    const targetFile = fileOf(target);
    if (!existsSync(targetFile)) {
      problems.push(`${from}: ${raw} -> ${target} does not exist`);
      continue;
    }
    if (fragment && targetFile.endsWith(".html") && !new RegExp(`\\bid="${fragment}"`).test(htmlOf(targetFile))) {
      problems.push(`${from}: ${raw} -> no element with id "${fragment}"`);
    }
  }
  if (!jsAllowed.has(from) && attrs(html, "script", "src").length)
    problems.push(`${from}: loads a script file (JS budget is 0 KB)`);
}

const sitemap = existsSync(join(dist, "sitemap.xml")) ? readFileSync(join(dist, "sitemap.xml"), "utf8") : "";
for (const route of routes)
  if (!sitemap.includes(`<loc>${site}${route.path}</loc>`)) problems.push(`sitemap.xml is missing ${route.path}`);

console.log(
  problems.length
    ? `FAIL (${problems.length})\n  ${problems.join("\n  ")}`
    : `PASS: ${routes.length} routes, ${pages.length} pages checked`,
);
process.exit(problems.length ? 1 : 0);
