// Refreshes the bundled GitHub dashboard fallback (public/data/github.json) from the published stats export.
// Usage: node scripts/update-snapshot.mjs [--dry]   (--dry validates and reports, writes nothing)
// After a refresh run `npm run test` and `npm run check:parity`: unit tests and the github baseline read this file.
import { writeFile } from "node:fs/promises";
import { isDashboard } from "../src/lib/github/validate.ts";

const URL_LATEST = "https://raw.githubusercontent.com/pypi-ahmad/pypi-ahmad/main/profile-stats/dashboard.json";
const target = new URL("../public/data/github.json", import.meta.url);

const response = await fetch(URL_LATEST, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`Fetching the export failed: HTTP ${response.status}`);
const data = await response.json();
if (!isDashboard(data)) throw new Error("The export failed validation; the bundled snapshot was left unchanged.");

console.log(
  `Valid export generated ${data.generatedAt} (${data.years.length} years, ${data.repositories?.length ?? 0} repositories).`,
);
if (process.argv.includes("--dry")) process.exit(0);
await writeFile(target, JSON.stringify(data) + "\n");
console.log(`Wrote ${target.pathname}`);
