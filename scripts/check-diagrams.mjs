// Verifies public/diagrams against tests/diagrams/manifest.json (path, bytes, sha256) and that every
// same-origin reference inside the diagram pages resolves to a file in public/ or a route in src/routes.ts.
// Usage: node scripts/check-diagrams.mjs [--write]   (--write regenerates the manifest from disk)
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "public");
const manifestFile = join(root, "tests/diagrams/manifest.json");
const ORIGIN = "https://pypi-ahmad.github.io";
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
const rel = (f) => relative(pub, f).split("\\").join("/");

// Fonts live outside diagrams/ but the pages load them by absolute URL, so they are pinned too.
const pinned = () =>
  [
    ...walk(join(pub, "diagrams")),
    ...["MonaSans-Variable.woff2", "MonaSansMono-Variable.woff2"].map((f) => join(pub, "fonts", f)),
  ]
    .map(rel)
    .sort();

if (process.argv.includes("--write")) {
  const files = pinned().map((path) => {
    const b = readFileSync(join(pub, path));
    return { path, bytes: b.length, sha256: sha(b) };
  });
  writeFileSync(manifestFile, JSON.stringify({ files }, null, 2) + "\n");
  console.log(`wrote ${files.length} entries`);
  process.exit(0);
}

const problems = [];
const { files } = JSON.parse(readFileSync(manifestFile, "utf8"));
const listed = new Set(files.map((f) => f.path));
for (const f of files) {
  const file = join(pub, f.path);
  if (!existsSync(file)) {
    problems.push(`missing: ${f.path}`);
    continue;
  }
  const b = readFileSync(file);
  if (b.length !== f.bytes) problems.push(`size mismatch: ${f.path} (${b.length} != ${f.bytes})`);
  else if (sha(b) !== f.sha256) problems.push(`sha256 mismatch: ${f.path}`);
}
for (const p of pinned()) if (!listed.has(p)) problems.push(`not in manifest: ${p}`);

const routes = [...readFileSync(join(root, "src/routes.ts"), "utf8").matchAll(/path:\s*"([^"]+)"/g)].map((m) => m[1]);
const resolves = (p) => {
  if (routes.includes(p)) return true;
  const f = join(pub, p);
  if (existsSync(f) && statSync(f).isFile()) return true;
  return p.endsWith("/") && existsSync(join(f, "index.html"));
};
let refs = 0,
  external = 0;
for (const f of files.filter((x) => x.path.endsWith(".html"))) {
  // Script bodies are skipped: JS tokens such as createObjectURL(blob) are not resources.
  const text = readFileSync(join(pub, f.path), "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const found = [
    ...text.matchAll(/\b(?:href|src|poster)\s*=\s*["']([^"']*)["']/gi),
    ...text.matchAll(/(?<![\w-])url\(\s*["']?([^"')]*)["']?\s*\)/gi),
    ...text.matchAll(/@import\s+["']([^"']+)["']/gi),
  ].map((m) => m[1].trim());
  for (const r of found) {
    if (!r || /^(#|data:|javascript:|mailto:|tel:|blob:)/i.test(r)) continue;
    let u;
    try {
      u = new URL(r, `${ORIGIN}/${f.path}`);
    } catch {
      problems.push(`unparsable ref in ${f.path}: ${r}`);
      continue;
    }
    if (u.origin !== ORIGIN) {
      external++;
      continue;
    }
    refs++;
    if (!resolves(posix.normalize(decodeURIComponent(u.pathname)))) problems.push(`unresolved in ${f.path}: ${r}`);
  }
}
console.log(
  `${files.length} files pinned, ${files.filter((x) => x.path.endsWith(".html")).length} html pages, ${refs} same-origin refs checked, ${external} cross-origin refs (not vendored)`,
);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("PASS");
