import type { Dashboard } from "./types";

// A snapshot comes from a network request, so its shape is checked before anything renders it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untrusted JSON, narrowed by the checks below
type Loose = Record<string, any>;

const isStr = (v: unknown): v is string => typeof v === "string";
const isDate = (v: unknown): boolean => isStr(v) && Number.isFinite(Date.parse(v));
const isCount = (v: unknown): boolean => Number.isInteger(v) && (v as number) >= 0;
const isNum = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isNumOrNull = (v: unknown): boolean => v === null || isNum(v);
const isArr = (v: unknown): v is Loose[] => Array.isArray(v);
const pairs = (v: unknown): boolean => isArr(v) && v.every((p) => isArr(p) && isStr(p[0]) && isNum(p[1]));

/** Only https://github.com/... links without credentials are ever rendered as links. */
export function isGithubUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "github.com" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** True when the optional repository, release and external-PR lists are well formed. */
function discoveryOk(d: Loose): boolean {
  const { repositories, releases, externalPullRequests, discoveryCoverage } = d;
  if (repositories !== undefined) {
    if (!isArr(repositories)) return false;
    const ok = repositories.every(
      (r: Loose) =>
        [r.name, r.fullName, r.description, r.language].every(isStr) &&
        isGithubUrl(r.url) &&
        isArr(r.topics) &&
        r.topics.every(isStr) &&
        isCount(r.stars) &&
        typeof r.fork === "boolean" &&
        typeof r.archived === "boolean" &&
        isDate(r.createdAt) &&
        (r.pushedAt === null || isDate(r.pushedAt)),
    );
    if (!ok) return false;
  }
  if (releases !== undefined) {
    if (!isArr(releases)) return false;
    const ok = releases.every(
      (r: Loose) =>
        isCount(r.id) &&
        [r.repository, r.title, r.tag, r.notes].every(isStr) &&
        isGithubUrl(r.url) &&
        isDate(r.publishedAt) &&
        typeof r.prerelease === "boolean" &&
        isArr(r.assets) &&
        r.assets.every((a: Loose) => isStr(a.name) && isGithubUrl(a.url) && isCount(a.size) && isCount(a.downloads)),
    );
    if (!ok) return false;
  }
  if (externalPullRequests !== undefined) {
    if (!isArr(externalPullRequests)) return false;
    const ok = externalPullRequests.every(
      (p: Loose) =>
        isCount(p.number) &&
        [p.repository, p.title, p.description].every(isStr) &&
        isGithubUrl(p.url) &&
        isDate(p.mergedAt),
    );
    if (!ok) return false;
  }
  // Partial discovery would make the totals misleading, so anything but "complete" is rejected.
  return (
    discoveryCoverage === undefined ||
    (!!discoveryCoverage &&
      isStr(discoveryCoverage.scope) &&
      ["repositories", "releases", "externalPullRequests"].every((k) => discoveryCoverage[k] === "complete"))
  );
}

function yearsOk(years: unknown): boolean {
  if (!isArr(years) || !years.length) return false;
  const dates = new Set<string>();
  const seen = new Set<number>();
  return years.every((y: Loose) => {
    if (!Number.isInteger(y.year) || seen.has(y.year) || !isArr(y.days) || !isNum(y.total)) return false;
    seen.add(y.year);
    let sum = 0;
    const days: Loose[] = y.days;
    const good = days.every((d) => {
      const at = new Date(`${d.date}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(d.date) ||
        !Number.isFinite(+at) ||
        at.toISOString().slice(0, 10) !== d.date ||
        at.getUTCFullYear() !== y.year ||
        dates.has(d.date) ||
        !Number.isInteger(d.count) ||
        d.count < 0 ||
        !Number.isInteger(d.level) ||
        d.level < 0 ||
        d.level > 4
      )
        return false;
      dates.add(d.date);
      sum += d.count;
      return true;
    });
    return good && sum === y.total;
  });
}

export function isDashboard(value: unknown): value is Dashboard {
  try {
    if (!value || typeof value !== "object") return false;
    const d = value as Loose;
    if (
      !discoveryOk(d) ||
      d.schemaVersion !== 1 ||
      d.login !== "pypi-ahmad" ||
      !isDate(d.generatedAt) ||
      !isStr(d.scope)
    )
      return false;
    const { summary: s, reach: r, coding: c, distribution: x } = d;
    return (
      [
        s.stars,
        s.repositories,
        s.contributions,
        s.commits,
        s.pullRequests,
        s.issues,
        s.streak.current,
        s.streak.longest,
      ].every(isNum) &&
      isArr(s.languages) &&
      s.languages.every((l: Loose) => isStr(l.name) && isNum(l.bytes)) &&
      [
        r.forks,
        r.watchers,
        r.reviews,
        r.pull_requests,
        r.merged_pull_requests,
        r.open_issues,
        r.closed_issues,
        r.external_total,
      ].every(isNum) &&
      pairs(r.star_series) &&
      isArr(r.external_recent) &&
      r.external_recent.every(isStr) &&
      [c.linesAdded, c.linesRemoved, x.releases, x.downloads, x.views, x.clones].every(isNumOrNull) &&
      [
        c.recentDays,
        c.coverage,
        c.repositories,
        x.releaseCoverage,
        x.trafficCoverage,
        x.repositories,
        x.trafficDays,
      ].every(isNum) &&
      isStr(c.timezone) &&
      isStr(c.method) &&
      pairs(c.languages) &&
      pairs(x.referrers) &&
      isArr(c.activeRepositories) &&
      c.activeRepositories.every((p: unknown) => isArr(p) && p.every(isStr)) &&
      c.weekdays.length === 7 &&
      c.hours.length === 24 &&
      [...c.weekdays, ...c.hours].every(isNum) &&
      yearsOk(d.years)
    );
  } catch {
    return false; // a missing section throws on property access: treat as invalid
  }
}
