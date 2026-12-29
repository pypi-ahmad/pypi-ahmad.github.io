import { MINE_BOARD, clone, createBase, random, type Base, type Game } from "./common";

export interface Cell {
  mine: boolean;
  open: boolean;
  flag: boolean;
  count: number; // adjacent mines
}
interface Minesweeper extends Base {
  planted: boolean;
  cells: Cell[];
}

const SIZE = MINE_BOARD;
const MINES = 10;

/** Indexes of the up-to-eight cells around `index` on the 9x9 board. */
export function neighbours(index: number): number[] {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const r = row + dy;
      const c = col + dx;
      if ((dx || dy) && r >= 0 && r < SIZE && c >= 0 && c < SIZE) out.push(r * SIZE + c);
    }
  return out;
}

/** Turn-based: `step` takes a cell index (and whether to flag it); there is no clock. */
export const minesweeper: Game<Minesweeper> = {
  create: (year) => ({
    ...createBase(year, SIZE, SIZE),
    lives: 1,
    planted: false,
    cells: Array.from({ length: SIZE * SIZE }, () => ({ mine: false, open: false, flag: false, count: 0 })),
  }),

  step(prev, input) {
    const index = input.cell;
    if (
      prev.status !== "playing" ||
      index === undefined ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= SIZE * SIZE
    )
      return prev;
    const s = clone(prev);
    const cell = s.cells[index];
    if (!cell || cell.open) return s;
    if (input.flag) {
      cell.flag = !cell.flag;
      return s;
    }
    if (cell.flag) return s;
    if (!s.planted) {
      // The first reveal and its neighbours are always safe.
      const safe = new Set([index, ...neighbours(index)]);
      const pool = s.cells.map((_, i) => i).filter((i) => !safe.has(i));
      for (let n = 0; n < MINES; n++) {
        const [picked] = pool.splice(Math.floor(random(s) * pool.length), 1);
        if (picked !== undefined) (s.cells[picked] as Cell).mine = true;
      }
      s.cells.forEach((c, i) => (c.count = neighbours(i).filter((n) => s.cells[n]?.mine).length));
      s.planted = true;
    }
    if (cell.mine) {
      cell.open = true;
      s.status = "lost";
      return s;
    }
    const stack = [index];
    for (let i = stack.pop(); i !== undefined; i = stack.pop()) {
      const c = s.cells[i];
      if (!c || c.open || c.flag || c.mine) continue;
      c.open = true;
      s.score += s.reward;
      if (!c.count) stack.push(...neighbours(i)); // an empty cell opens its neighbours
    }
    if (s.cells.every((c) => c.open || c.mine)) s.status = "won";
    return s;
  },

  draw() {
    /* the board is real buttons, not a canvas */
  },
};
