// Shared engine pieces. Games are pure: step(state, input, dt) returns the next state and never touches the DOM.
export type Dir = "up" | "down" | "left" | "right";
export type Status = "ready" | "playing" | "paused" | "won" | "lost";

/** The slice of a contribution year the games are built from. `challengeSeed` replaces the data in daily mode. */
export interface PlayableYear {
  year: number;
  days: { date: string; count: number }[];
  total: number;
  challengeSeed?: number;
}
export interface Input {
  direction?: Dir | undefined;
  action?: boolean | undefined;
  pointer?: { x: number; y: number } | undefined; // board units
  cell?: number | undefined; // minesweeper: cell index
  flag?: boolean | undefined; // minesweeper: flag instead of reveal
}
export interface Colors {
  surface: string;
  text: string;
  muted: string;
  accent: string;
  danger: string;
  reward: string;
}
export interface Base {
  seed: number;
  width: number;
  height: number;
  status: Status;
  score: number;
  lives: number;
  clock: number;
  reward: number; // points per scoring event: the average contributions on an active day
  wave?: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface Game<S extends Base = Base> {
  create(year: PlayableYear): S;
  step(state: S, input: Input, dt: number): S;
  draw(ctx: CanvasRenderingContext2D, state: S, colors: Colors): void;
}

/** Minesweeper is a 9x9 board; the page needs the size without loading the engine. */
export const MINE_BOARD = 9;

export const DIRS: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const DIR_LIST = Object.values(DIRS);

export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
export const same = (a: Point, b: Point): boolean => a.x === b.x && a.y === b.y;

/** Deterministic 32-bit seed: from the daily challenge, or hashed from the year's day-by-day counts. */
export function seedOf(year: PlayableYear): number {
  if (Number.isInteger(year.challengeSeed)) return (year.challengeSeed as number) >>> 0 || 1;
  let hash = year.year >>> 0;
  for (const day of year.days)
    for (const ch of `${day.date}:${day.count}`) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619) >>> 0;
  return hash || 1;
}

/** Linear congruential generator; advances `state.seed` and returns [0, 1). */
export function random(state: { seed: number }): number {
  state.seed = (Math.imul(state.seed, 1664525) + 1013904223) >>> 0;
  return state.seed / 4294967296;
}

export function createBase(year: PlayableYear, width: number, height: number): Base {
  const active = year.days.filter((d) => d.count).length;
  return {
    seed: seedOf(year),
    width,
    height,
    status: "playing",
    score: 0,
    lives: 3,
    clock: 0,
    reward: Math.max(1, Math.round(year.total / Math.max(1, active))),
  };
}

/** A random grid cell not in `taken`, or null when the grid is full. */
export function freeCell(state: Base, taken: Point[]): Point | null {
  const free: Point[] = [];
  for (let y = 0; y < state.height; y++)
    for (let x = 0; x < state.width; x++) if (!taken.some((t) => t.x === x && t.y === y)) free.push({ x, y });
  return free.length ? (free[Math.floor(random(state) * free.length)] ?? null) : null;
}

export function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
export function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
