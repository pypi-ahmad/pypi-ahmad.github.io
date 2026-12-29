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

interface Bomb extends Point {
  time: number;
}
interface Bomberman extends Base {
  player: Point;
  walls: Point[];
  crates: Point[];
  bombs: Bomb[];
  blasts: Bomb[]; // lingering flames, same shape as a bomb: cell plus time left
  enemies: Point[];
  exit: Point;
  ticks: number;
  cooldown: number;
}

const FUSE = 2;
const FLAME = 0.5;
const STEP = 0.15;

export const bomberman: Game<Bomberman> = {
  create(year) {
    const s: Bomberman = {
      ...createBase(year, 13, 11),
      lives: 1,
      player: { x: 1, y: 1 },
      walls: [],
      crates: [],
      bombs: [],
      blasts: [],
      enemies: [
        { x: 11, y: 9 },
        { x: 11, y: 1 },
      ],
      exit: { x: 11, y: 9 },
      ticks: 0,
      cooldown: 0,
    };
    for (let y = 0; y < 11; y++)
      for (let x = 0; x < 13; x++) {
        if (x === 0 || y === 0 || x === 12 || y === 10 || (x % 2 === 0 && y % 2 === 0)) s.walls.push({ x, y });
        else if (x > 2 && x < 11 && y > 1 && y < 9 && random(s) < 0.36) s.crates.push({ x, y });
      }
    return s;
  },

  step(prev, input, dt) {
    if (prev.status !== "playing") return prev;
    const s = clone(prev);
    s.clock += dt;
    s.cooldown -= dt;
    s.blasts = s.blasts.map((b) => ({ ...b, time: b.time - dt })).filter((b) => b.time > 0);

    if (input.action && s.cooldown <= 0 && s.bombs.length < 3 && !s.bombs.some((b) => same(b, s.player))) {
      s.bombs.push({ ...s.player, time: FUSE });
      s.cooldown = 0.4;
    }
    s.bombs.forEach((b) => (b.time -= dt));
    for (const bomb of s.bombs) {
      if (bomb.time > 0) continue;
      s.blasts.push({ x: bomb.x, y: bomb.y, time: FLAME });
      for (const [dx, dy] of DIR_LIST)
        for (let reach = 1; reach <= 2; reach++) {
          const cell = { x: bomb.x + dx * reach, y: bomb.y + dy * reach, time: FLAME };
          if (s.walls.some((w) => same(w, cell))) break;
          s.blasts.push(cell);
          const crate = s.crates.find((c) => same(c, cell));
          if (crate) {
            s.crates = s.crates.filter((c) => c !== crate);
            s.score += s.reward;
            break; // a crate stops the flame
          }
        }
    }
    s.bombs = s.bombs.filter((b) => b.time > 0);

    if (s.clock >= STEP) {
      s.clock = 0;
      s.ticks++;
      const [dx, dy] = input.direction ? DIRS[input.direction] : [0, 0];
      const target = { x: s.player.x + (dx ?? 0), y: s.player.y + (dy ?? 0) };
      const solid = () => [...s.walls, ...s.crates, ...s.bombs];
      if (!solid().some((o) => same(o, target))) s.player = target;
      if (s.ticks % 4 === 0)
        s.enemies = s.enemies.map((e) => {
          const options = DIR_LIST.map(([x, y]) => ({ x: e.x + x, y: e.y + y })).filter(
            (c) => !solid().some((o) => same(o, c)),
          );
          return options.length ? (options[Math.floor(random(s) * options.length)] ?? e) : e;
        });
    }

    const alive = s.enemies.filter((e) => !s.blasts.some((b) => same(b, e)));
    s.score += (s.enemies.length - alive.length) * s.reward * 10;
    s.enemies = alive;
    if ([...s.blasts, ...s.enemies].some((o) => same(o, s.player))) s.status = "lost";
    else if (!s.enemies.length && same(s.player, s.exit)) s.status = "won";
    return s;
  },

  draw(ctx, s, colors) {
    s.walls.forEach((w) => rect(ctx, w.x + 0.04, w.y + 0.04, 0.92, 0.92, colors.muted));
    s.crates.forEach((c) => {
      rect(ctx, c.x + 0.1, c.y + 0.1, 0.8, 0.8, colors.accent);
      rect(ctx, c.x + 0.4, c.y + 0.1, 0.1, 0.8, colors.surface);
    });
    rect(ctx, s.exit.x + 0.1, s.exit.y + 0.1, 0.8, 0.8, s.enemies.length ? colors.muted : colors.reward); // the exit opens when the enemies are gone
    s.bombs.forEach((b) => {
      disc(ctx, b.x + 0.5, b.y + 0.5, 0.35, colors.text);
      ctx.fillStyle = colors.surface;
      ctx.font = "0.4px sans-serif";
      ctx.fillText(String(Math.ceil(b.time)), b.x + 0.37, b.y + 0.64);
    });
    s.blasts.forEach((b) => rect(ctx, b.x + 0.1, b.y + 0.1, 0.8, 0.8, colors.danger));
    s.enemies.forEach((e) => {
      disc(ctx, e.x + 0.5, e.y + 0.5, 0.32, colors.danger);
      rect(ctx, e.x + 0.4, e.y + 0.3, 0.15, 0.2, colors.surface);
    });
    disc(ctx, s.player.x + 0.5, s.player.y + 0.5, 0.3, colors.text);
  },
};
