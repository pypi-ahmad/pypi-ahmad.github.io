import { MS_PER_DAY, addDays, parseDay, pluralContribution } from "./format";
import type { CalendarYear, Day, Language, Repository } from "./types";

/** Every recorded day across all years, oldest first. */
export const flattenDays = (years: readonly CalendarYear[] = []): Day[] =>
  years.flatMap((y) => y.days).sort((a, b) => a.date.localeCompare(b.date));

export interface LanguageShare extends Language {
  percent: number;
}
/** The first `limit` languages (already sorted by bytes in the snapshot) with their share of ALL language bytes. */
export function languageShares(languages: readonly Language[] = [], limit = 8): LanguageShare[] {
  const total = languages.reduce((sum, l) => sum + l.bytes, 0);
  return total ? languages.slice(0, limit).map((l) => ({ ...l, percent: (l.bytes / total) * 100 })) : [];
}

export interface Streaks {
  allTime: number;
  coverageStart: string | null;
  coverageEnd: string | null;
  currentStart: string | null;
  currentEnd: string | null;
  longest: number;
  longestStart: string | null;
  longestEnd: string | null;
}
/** Streaks as of `asOf`. An unfinished current day with no activity does not break yesterday's streak. */
export function streaks(years: readonly CalendarYear[], asOf: string): Streaks {
  const days = flattenDays(years);
  const counts = new Map(days.map((d) => [d.date, d.count]));
  let end = asOf;
  if (counts.get(end) === 0) end = addDays(end, -1);
  let cursor = end;
  let currentStart: string | null = null;
  while ((counts.get(cursor) ?? 0) > 0) {
    currentStart = cursor;
    cursor = addDays(cursor, -1);
  }
  let run = 0;
  let runStart: string | null = null;
  let longest = 0;
  let longestStart: string | null = null;
  let longestEnd: string | null = null;
  let previous: string | null = null;
  for (const day of days.filter((d) => d.date <= asOf)) {
    if (previous && addDays(previous, 1) !== day.date) run = 0;
    if (day.count > 0) {
      if (run === 0) runStart = day.date;
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else run = 0;
    previous = day.date;
  }
  return {
    allTime: days.reduce((sum, d) => sum + d.count, 0),
    coverageStart: days[0]?.date ?? null,
    coverageEnd: days.at(-1)?.date ?? null,
    currentStart,
    currentEnd: currentStart ? end : null,
    longest,
    longestStart,
    longestEnd,
  };
}

export interface RollingDay {
  date: string;
  count: number | null; // null: the snapshot has no record for this date (never shown as zero)
  level: number | null;
  outside?: true; // padding cell that completes the first or last week
}
export interface RollingWindow {
  start: string;
  end: string;
  days: RollingDay[];
  cells: RollingDay[]; // whole weeks, Sunday first, column-major
  months: { label: string; column: number; hidden: boolean }[];
  weeks: number;
  total: number;
  complete: boolean;
}
/** The trailing `length` days ending at `end`, laid out as GitHub-style weeks. */
export function rollingWindow(years: readonly CalendarYear[], end: string, length = 365): RollingWindow {
  const known = new Map(flattenDays(years).map((d) => [d.date, d]));
  const start = addDays(end, -(length - 1));
  const missing = (date: string): RollingDay => ({ date, count: null, level: null });
  const days = Array.from({ length }, (_, i) => {
    const date = addDays(start, i);
    return known.get(date) ?? missing(date);
  });
  const gridStart = addDays(start, -parseDay(start).getUTCDay());
  const gridEnd = addDays(end, 6 - parseDay(end).getUTCDay());
  const count = Math.round((+parseDay(gridEnd) - +parseDay(gridStart)) / MS_PER_DAY) + 1;
  const cells = Array.from({ length: count }, (_, i): RollingDay => {
    const date = addDays(gridStart, i);
    if (date < start || date > end) return { date, outside: true, count: null, level: null };
    return known.get(date) ?? missing(date);
  });
  const months: RollingWindow["months"] = [];
  let lastMonth = "";
  for (const day of days) {
    const month = day.date.slice(0, 7);
    if (month === lastMonth) continue;
    lastMonth = month;
    months.push({
      label: new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(parseDay(day.date)),
      column: Math.floor((+parseDay(day.date) - +parseDay(gridStart)) / MS_PER_DAY / 7) + 1,
      hidden: false,
    });
  }
  // A partial first week can share its column with the next month's label; keep both words, show the later one.
  months.forEach((m, i) => {
    if (months[i + 1]?.column === m.column) m.hidden = true;
  });
  return {
    start,
    end,
    days,
    cells,
    months,
    weeks: count / 7,
    total: days.reduce((sum, d) => sum + (d.count ?? 0), 0),
    complete: days.every((d) => d.count !== null),
  };
}

export interface YearSummary {
  total: number;
  active: number;
  months: number[]; // 12 monthly totals
  covered: boolean[]; // whether each month has any recorded day
  busiest: number[]; // month indexes tied for the highest total (empty when there is no activity)
}
export function summariseYear(year: Pick<CalendarYear, "days">): YearSummary {
  const months: number[] = Array<number>(12).fill(0);
  for (const d of year.days) {
    const m = Number(d.date.slice(5, 7)) - 1;
    months[m] = (months[m] ?? 0) + d.count;
  }
  const top = Math.max(...months);
  return {
    total: year.days.reduce((sum, d) => sum + d.count, 0),
    active: year.days.filter((d) => d.count > 0).length,
    months,
    covered: months.map((_, i) => year.days.some((d) => Number(d.date.slice(5, 7)) === i + 1)),
    busiest: top ? months.flatMap((v, i) => (v === top ? [i] : [])) : [],
  };
}

export interface Comparison {
  a: YearSummary;
  b: YearSummary;
  coverage: string;
  comparable: boolean;
}
/** Compare two years on the calendar dates both recorded (`full` = whole years as recorded). */
export function compareYears(a: CalendarYear, b: CalendarYear, full = false): Comparison {
  if (full)
    return {
      a: summariseYear(a),
      b: summariseYear(b),
      coverage: "Full recorded years; coverage may differ.",
      comparable: a.days.length > 0 && b.days.length > 0,
    };
  const left = new Map(a.days.map((d) => [d.date.slice(5), d]));
  const right = new Map(b.days.map((d) => [d.date.slice(5), d]));
  const shared = [...left.keys()].filter((k) => right.has(k)).sort();
  const pick = (map: Map<string, Day>) => ({ days: shared.flatMap((k) => map.get(k) ?? []) });
  return {
    a: summariseYear(pick(left)),
    b: summariseYear(pick(right)),
    comparable: shared.length > 0,
    coverage: shared.length
      ? `Matched dates: ${shared[0]}–${shared.at(-1)} (${shared.length} shared calendar dates). Unshared dates, including unmatched leap days, are excluded.`
      : "No shared calendar dates are available.",
  };
}

/**
 * A year-over-year percentage is only meaningful when the earlier year had enough activity. With a base of 1 or 2
 * contributions every later year reads as thousands of percent, so below this many contributions the figure is hidden.
 */
export const MIN_BASE_FOR_PERCENT = 100;

/** Percentage change from `base` to `current`, or null when the base is too small to mean anything. */
export function percentChange(current: number, base: number): number | null {
  return base >= MIN_BASE_FOR_PERCENT ? ((current - base) / base) * 100 : null;
}

export interface Page<T> {
  page: number;
  pages: number;
  items: T[];
}
/** Clamp an untrusted page number into 1..pages and return that slice. */
export function paginate<T>(items: readonly T[], requested: unknown, size = 10): Page<T> {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(requested)) || 1));
  return { page, pages, items: items.slice((page - 1) * size, page * size) };
}

/** Filter and sort repositories from the URL params. `now` is the snapshot date, not the browser's. */
export function filterRepositories(
  repositories: readonly Repository[],
  params: URLSearchParams,
  now: string,
  featured: readonly string[] = [],
): Repository[] {
  const query = (params.get("q") ?? "").trim().toLowerCase();
  const days = ["30", "90", "365"].includes(params.get("activity") ?? "") ? Number(params.get("activity")) : 0;
  const since = Date.parse(now) - days * MS_PER_DAY;
  const language = params.get("language");
  const topic = params.get("topic");
  const rank = (r: Repository) => {
    const i = featured.indexOf(r.url);
    return i < 0 ? Infinity : i;
  };
  const result = repositories.filter(
    (r) =>
      (params.get("forks") === "1" || !r.fork) &&
      (params.get("archived") === "1" || !r.archived) &&
      (!query || `${r.name} ${r.description} ${r.topics.join(" ")}`.toLowerCase().includes(query)) &&
      (!language || r.language === language) &&
      (!topic || r.topics.includes(topic)) &&
      (!days || (r.pushedAt !== null && Date.parse(r.pushedAt) >= since)),
  );
  const byName = (a: Repository, b: Repository) => a.name.localeCompare(b.name, "en");
  const byPush = (a: Repository, b: Repository) =>
    (Date.parse(b.pushedAt ?? "") || 0) - (Date.parse(a.pushedAt ?? "") || 0);
  return result.sort((a, b) => {
    switch (params.get("sort")) {
      case "name":
        return byName(a, b);
      case "stars":
        return b.stars - a.stars || byName(a, b);
      case "recent":
        return byPush(a, b) || byName(a, b);
      default: {
        const d = rank(a) - rank(b);
        return (Number.isNaN(d) ? 0 : d) || byPush(a, b) || byName(a, b); // Infinity - Infinity is NaN: both unfeatured
      }
    }
  });
}

/** Plain-text teaser of Markdown release or PR notes: no code, links, headings or emphasis, max 300 characters. */
export function summariseMarkdown(markdown: string): string {
  const text = markdown
    .replace(/```[\s\S]*?(?:```|$)/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(?:#{1,6}\s+|[-*>]\s+)/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 300 ? `${text.slice(0, 300).replace(/\s+\S*$/, "")}…` : text;
}

export const dayLabel = (day: { date: string; count: number }): string =>
  `${day.date}: ${pluralContribution(day.count)}`;
