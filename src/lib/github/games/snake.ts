import {
  DIRS,
  clone,
  createBase,
  disc,
  freeCell,
  rect,
  same,
  type Base,
  type Dir,
  type Game,
  type Point,
} from "./common";

interface Snake extends Base {
  direction: Dir;
  snake: Point[];
  eaten: number;
  food: Point | null;
}

const TARGET = 20;
const TICK = 0.13;

export const snake: Game<Snake> = {
  create(year) {
    const state: Snake = {
      ...createBase(year, 20, 14),
      lives: 1,
      direction: "right",
      snake: [
        { x: 4, y: 6 },
        { x: 3, y: 6 },
        { x: 2, y: 6 },
      ],
      eaten: 0,
      food: null,
    };
    state.food = freeCell(state, state.snake);
    return state;
  },

  step(prev, input, dt) {
    if (prev.status !== "playing") return prev;
    const s = clone(prev);
    s.clock += dt;
    if (s.clock < TICK) return s;
    s.clock = 0;
    if (input.direction) {
      const [cx, cy] = DIRS[s.direction];
      const [nx, ny] = DIRS[input.direction];
      if (cx + nx !== 0 || cy + ny !== 0) s.direction = input.direction; // no instant U-turn
    }
    const [dx, dy] = DIRS[s.direction];
    const head = s.snake[0] as Point;
    const next = { x: head.x + dx, y: head.y + dy };
    const eats = !!s.food && same(next, s.food);
    const body = eats ? s.snake : s.snake.slice(0, -1); // the tail cell is free unless we grow
    if (next.x < 0 || next.y < 0 || next.x >= s.width || next.y >= s.height || body.some((p) => same(p, next))) {
      s.status = "lost";
      return s;
    }
    s.snake.unshift(next);
    if (eats) {
      s.eaten++;
      s.score += s.reward;
      s.food = freeCell(s, s.snake);
      if (s.eaten >= TARGET || !s.food) s.status = "won";
    } else s.snake.pop();
    return s;
  },

  draw(ctx, s, colors) {
    s.snake.forEach((p, i) => rect(ctx, p.x + 0.07, p.y + 0.07, 0.86, 0.86, i ? colors.accent : colors.text));
    if (s.food) disc(ctx, s.food.x + 0.5, s.food.y + 0.5, 0.3, colors.reward);
  },
};
