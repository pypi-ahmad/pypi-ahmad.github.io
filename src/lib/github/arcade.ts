import { GAME_IDS, type GameId } from "./params";

// Keys and formats are shared with the previous version of the page, so scores already saved in a browser carry over.
export const PROGRESS_KEY = "github-arcade-progress:v1";
export const BEST_PREFIX = "github-arcade:";

export const ACHIEVEMENTS = {
  finish: "Finish a game",
  win: "Win a game",
  seven: "Finish all seven games",
  three: "Win three different games",
  daily: "Win a daily challenge",
} as const;
export type AchievementId = keyof typeof ACHIEVEMENTS;

export interface Run {
  id: string;
  game: GameId;
  mode: "daily" | "free";
  outcome: "won" | "lost";
  score: number;
  identity: string;
  challenge?: string | null;
  finishedAt: string;
}
export interface Progress {
  version: 1;
  runs: Run[];
  achievements: AchievementId[];
  finishedGames: GameId[];
  wonGames: GameId[];
}
export const emptyProgress = (): Progress => ({
  version: 1,
  runs: [],
  achievements: [],
  finishedGames: [],
  wonGames: [],
});

const isGame = (v: unknown): v is GameId => GAME_IDS.some((g) => g === v);
const isAchievement = (v: unknown): v is AchievementId => typeof v === "string" && Object.hasOwn(ACHIEVEMENTS, v);

export function isValidDate(value: string | null | undefined): value is string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export interface DailyChallenge {
  date: string;
  game: GameId;
  seed: number;
  identity: string;
}
/** Everyone gets the same game and layout for a given UTC date. Future or invalid dates fall back to `today`. */
export function dailyChallenge(
  date: string | null | undefined,
  today = new Date().toISOString().slice(0, 10),
): DailyChallenge {
  const day = isValidDate(date) && date <= today ? date : today;
  const game = GAME_IDS[((Math.floor(Date.parse(`${day}T00:00:00Z`) / 864e5) % 7) + 7) % 7] as GameId;
  let seed = 1;
  for (const ch of `${day}:${game}`) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
  return { date: day, game, seed: seed || 1, identity: `daily:${day}:${game}:v1` };
}

export const bestKey = (game: GameId, year: number, snapshot: string): string =>
  `${BEST_PREFIX}${game}:${year}:${snapshot}`;

export function loadBest(key: string): number {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value >= 0 ? value : 0;
  } catch {
    return 0;
  }
}
export function saveBest(key: string, score: number): number {
  const best = Math.max(loadBest(key), score);
  try {
    localStorage.setItem(key, String(best));
  } catch {
    /* storage blocked: the best score lasts for this visit only */
  }
  return best;
}

export function loadProgress(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "null") as Partial<Progress> | null;
    if (raw?.version !== 1 || !Array.isArray(raw.runs) || !Array.isArray(raw.achievements)) return emptyProgress();
    return {
      version: 1,
      runs: raw.runs
        .filter(
          (r): r is Run =>
            typeof r?.id === "string" &&
            isGame(r.game) &&
            ["daily", "free"].includes(r.mode) &&
            ["won", "lost"].includes(r.outcome) &&
            Number.isFinite(r.score) &&
            r.score >= 0 &&
            typeof r.identity === "string" &&
            Number.isFinite(Date.parse(r.finishedAt)),
        )
        .slice(0, 100),
      achievements: raw.achievements.filter(isAchievement),
      finishedGames: (raw.finishedGames ?? []).filter(isGame),
      wonGames: (raw.wonGames ?? []).filter(isGame),
    };
  } catch {
    return emptyProgress();
  }
}

/** Adds a finished run (ignored if its id is already recorded), recomputes achievements and saves. */
export function recordRun(run: Run, current: Progress = loadProgress()): Progress {
  if (current.runs.some((r) => r.id === run.id)) return current;
  const runs = [run, ...current.runs];
  const wins = runs.filter((r) => r.outcome === "won");
  const finishedGames = [...new Set([...current.finishedGames, ...runs.map((r) => r.game)])];
  const wonGames = [...new Set([...current.wonGames, ...wins.map((r) => r.game)])];
  const earned: AchievementId[] = [
    "finish",
    ...(wonGames.length ? (["win"] as const) : []),
    ...(finishedGames.length === GAME_IDS.length ? (["seven"] as const) : []),
    ...(wonGames.length >= 3 ? (["three"] as const) : []),
    ...(wins.some((r) => r.mode === "daily") ? (["daily"] as const) : []),
  ];
  const next: Progress = {
    version: 1,
    runs: runs.slice(0, 100),
    achievements: [...new Set([...current.achievements, ...earned])],
    finishedGames,
    wonGames,
  };
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: progress lasts for this visit only */
  }
  return next;
}

/** Removes every arcade key. Returns false when storage is unavailable. */
export function clearProgress(): boolean {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key === PROGRESS_KEY || key?.startsWith(BEST_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}
