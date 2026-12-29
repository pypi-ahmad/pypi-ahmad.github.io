import type { Dashboard } from "./types";

export const TABS = ["overview", "projects", "activity", "impact", "arcade", "animations"] as const;
export type Tab = (typeof TABS)[number];

export const GAME_IDS = ["snake", "pacman", "breakout", "galaga", "bomberman", "puzzle", "minesweeper"] as const;
export type GameId = (typeof GAME_IDS)[number];

/** Allowed values for the enumerated query parameters; anything else is dropped. */
const ALLOWED: Record<string, readonly string[]> = {
  tab: TABS,
  calendar: ["calendar", "3d"],
  period: ["matched", "full"],
  mode: ["free", "daily"],
  game: GAME_IDS,
  sort: ["recent", "name", "stars"],
  activity: ["30", "90", "365"],
  forks: ["1"],
  archived: ["1"],
  releaseYear: ["all"],
};
const PAGE_PARAMS = ["page", "releasePage", "impactPage"];
const PAGE = /^[1-9]\d{0,6}$/;

/** The query parameters each tab reads. A parameter listed for another tab only is dropped when switching tabs. */
export const TAB_PARAMS: Record<Tab, readonly string[]> = {
  overview: [],
  projects: ["q", "language", "topic", "activity", "sort", "forks", "archived", "page"],
  activity: ["year", "compare", "period", "day", "calendar", "releaseRepo", "releaseYear", "releasePage"],
  impact: ["impactPage"],
  arcade: ["year", "mode", "challenge", "game"],
  animations: [],
};

/** A copy of `params` for `tab`: parameters that belong only to other tabs are removed, anything else is kept. */
export function paramsForTab(params: URLSearchParams, tab: Tab): URLSearchParams {
  const next = new URLSearchParams(params);
  const own = TAB_PARAMS[tab];
  for (const keys of Object.values(TAB_PARAMS)) for (const key of keys) if (!own.includes(key)) next.delete(key);
  next.set("tab", tab);
  return next;
}

/**
 * Returns a copy of the query with invalid values removed, so a bad link falls back to the default view.
 * Once the data is loaded, params that name a year, day, language, topic or release repository are checked against it.
 */
export function normaliseParams(search: string | URLSearchParams, data?: Dashboard | null): URLSearchParams {
  const params = new URLSearchParams(search);
  for (const [key, allowed] of Object.entries(ALLOWED)) {
    const value = params.get(key);
    if (value !== null && !allowed.includes(value)) params.delete(key);
  }
  for (const key of PAGE_PARAMS) {
    const value = params.get(key);
    if (value !== null && !PAGE.test(value)) params.delete(key);
  }
  if (!data) return params;

  for (const key of ["year", "compare"]) {
    const value = params.get(key);
    if (value !== null && !data.years.some((y) => String(y.year) === value)) params.delete(key);
  }
  const day = params.get("day");
  if (day !== null && !data.years.some((y) => y.days.some((d) => d.date === day))) params.delete("day");

  const { repositories, releases } = data;
  if (repositories) {
    const language = params.get("language");
    if (language !== null && !repositories.some((r) => r.language === language)) params.delete("language");
    const topic = params.get("topic");
    if (topic !== null && !repositories.some((r) => r.topics.includes(topic))) params.delete("topic");
  }
  const releaseRepo = params.get("releaseRepo");
  if (releases && releaseRepo !== null && !releases.some((r) => r.repository === releaseRepo))
    params.delete("releaseRepo");
  return params;
}

export const isTab = (value: string | null): value is Tab => TABS.some((tab) => tab === value);

/** The visible tab: `?tab=` if valid, else Overview. */
export function activeTab(params: URLSearchParams): Tab {
  const tab = params.get("tab");
  return isTab(tab) ? tab : "overview";
}
