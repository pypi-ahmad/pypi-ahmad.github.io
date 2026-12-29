import {
  DIRS,
  DIR_LIST,
  clone,
  createBase,
  disc,
  random,
  rect,
  same,
  type Base,
  type Game,
  type Point,
} from "./common";

interface Pellet extends Point {
  power: boolean;
}
interface Pacman extends Base {
  player: Point;
  walls: Point[];
  pellets: Pellet[];
  ghosts: Point[];
  power: number; // seconds of power-up left
  ticks: number;
}

const GHOST_HOME: Point[] = [
  { x: 17, y: 11 },
  { x: 17, y: 1 },
];
const TICK = 0.16;

export const pacman: Game<Pacman> = {
  create(year) {
    const s: Pacman = {
      ...createBase(year, 19, 13),
      player: { x: 1, y: 1 },
      walls: [],
      pellets: [],
      ghosts: clone(GHOST_HOME),
      power: 0,
      ticks: 0,
    };
    for (let y = 0; y < s.height; y++)
      for (let x = 0; x < s.width; x++) {
        const wall = x === 0 || y === 0 || x === 18 || y === 12 || (x % 4 === 0 && y > 1 && y < 11 && y !== 6);
        if (wall) s.walls.push({ x, y });
        else if (x !== 1 || y !== 1) s.pellets.push({ x, y, power: (x === 1 || x === 17) && (y === 1 || y === 11) });
      }
    return s;
  },

  step(prev, input, dt) {
    if (prev.status !== "playing") return prev;
    const s = clone(prev);
    s.clock += dt;
    s.power = Math.max(0, s.power - dt);
    if (s.clock < TICK) return s;
    s.clock = 0;
    s.ticks++;

    const [dx, dy] = input.direction ? DIRS[input.direction] : [0, 0];
    const target = { x: s.player.x + (dx ?? 0), y: s.player.y + (dy ?? 0) };
    if (!s.walls.some((w) => same(w, target))) s.player = target;

    const eaten = s.pellets.find((p) => same(p, s.player));
    if (eaten) {
      s.pellets = s.pellets.filter((p) => p !== eaten);
      s.score += s.reward;
      if (eaten.power) s.power = 6;
    }

    if (s.ticks % 2 === 0) {
      // Ghosts take the open neighbour closest to the player (farthest while powered), with a 20% random wander.
      s.ghosts = s.ghosts.map((g) => {
        const options = DIR_LIST.map(([x, y]) => ({ x: g.x + x, y: g.y + y })).filter(
          (c) => !s.walls.some((w) => same(w, c)),
        );
        const dist = (c: Point) => Math.abs(c.x - s.player.x) + Math.abs(c.y - s.player.y);
        options.sort((a, b) => (dist(a) - dist(b)) * (s.power ? -1 : 1));
        return options[random(s) < 0.8 ? 0 : Math.floor(random(s) * options.length)] ?? g;
      });
    }

    for (let i = 0; i < s.ghosts.length; i++) {
      const ghost = s.ghosts[i] as Point;
      if (!same(s.player, ghost)) continue;
      if (s.power) {
        s.score += s.reward * 5;
        s.ghosts[i] = { x: 17, y: 11 };
      } else {
        s.lives--;
        s.player = { x: 1, y: 1 };
        s.ghosts = clone(GHOST_HOME);
        if (s.lives === 0) s.status = "lost";
        break;
      }
    }
    if (s.status === "playing" && !s.pellets.length) s.status = "won";
    return s;
  },

  draw(ctx, s, colors) {
    s.walls.forEach((w) => rect(ctx, w.x + 0.08, w.y + 0.08, 0.84, 0.84, colors.accent));
    s.pellets.forEach((p) => disc(ctx, p.x + 0.5, p.y + 0.5, p.power ? 0.28 : 0.1, colors.reward));
    disc(ctx, s.player.x + 0.5, s.player.y + 0.5, 0.4, colors.text);
    s.ghosts.forEach((g) => {
      rect(ctx, g.x + 0.12, g.y + 0.12, 0.76, 0.76, s.power ? colors.muted : colors.danger);
      disc(ctx, g.x + 0.35, g.y + 0.35, 0.08, colors.surface);
    });
  },
};
