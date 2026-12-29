import { clone, createBase, disc, random, rect, type Base, type Game } from "./common";

interface Enemy {
  x: number;
  y: number;
  hp: number;
}
interface Shot {
  x: number;
  y: number;
}
interface Galaga extends Base {
  player: number;
  enemies: Enemy[];
  shots: Shot[];
  hostile: Shot[];
  wave: number;
  direction: 1 | -1;
  cooldown: number;
  fireClock: number;
  invulnerable: number;
}

const formation = (wave: number): Enemy[] =>
  Array.from({ length: 18 }, (_, i) => ({
    x: 75 + (i % 6) * 85,
    y: 42 + Math.floor(i / 6) * 34,
    hp: wave === 3 ? 2 : 1,
  }));

export const galaga: Game<Galaga> = {
  create: (year) => ({
    ...createBase(year, 640, 400),
    player: 320,
    enemies: formation(1),
    shots: [],
    hostile: [],
    wave: 1,
    direction: 1,
    cooldown: 0,
    fireClock: 0,
    invulnerable: 0,
  }),

  step(prev, input, dt) {
    if (prev.status !== "playing") return prev;
    const s = clone(prev);
    s.cooldown -= dt;
    s.fireClock += dt;
    s.invulnerable = Math.max(0, s.invulnerable - dt);
    const move = input.direction === "left" ? -1 : input.direction === "right" ? 1 : 0;
    s.player = Math.max(14, Math.min(626, input.pointer?.x ?? s.player + move * dt * 310));
    if (input.action && s.cooldown <= 0) {
      s.shots.push({ x: s.player, y: 355 });
      s.cooldown = 0.18;
    }
    s.enemies.forEach((e) => (e.x += s.direction * dt * (24 + s.wave * 8)));
    if (s.enemies.some((e) => e.x < 20 || e.x > 620)) {
      s.direction = s.direction === 1 ? -1 : 1;
      s.enemies.forEach((e) => (e.y += 8));
    }
    if (s.fireClock >= 0.7 && s.enemies.length) {
      const shooter = s.enemies[Math.floor(random(s) * s.enemies.length)];
      if (shooter) s.hostile.push({ x: shooter.x, y: shooter.y });
      s.fireClock = 0;
    }
    for (const shot of s.shots) {
      shot.y -= 360 * dt;
      const target = s.enemies.find((e) => Math.abs(e.x - shot.x) < 18 && Math.abs(e.y - shot.y) < 14);
      if (target) {
        target.hp--;
        shot.y = -1;
        s.score += s.reward;
      }
    }
    s.shots = s.shots.filter((b) => b.y > 0);
    s.enemies = s.enemies.filter((e) => e.hp > 0);
    for (const bomb of s.hostile) {
      bomb.y += (140 + s.wave * 20) * dt;
      if (!s.invulnerable && Math.abs(bomb.y - 365) < 14 && Math.abs(bomb.x - s.player) < 17) {
        s.lives--;
        s.invulnerable = 1.5;
        bomb.y = 500;
      }
    }
    s.hostile = s.hostile.filter((b) => b.y < 410);
    if (s.lives <= 0 || s.enemies.some((e) => e.y > 340)) s.status = "lost";
    else if (!s.enemies.length) {
      if (s.wave === 3) s.status = "won";
      else {
        s.wave++;
        s.enemies = formation(s.wave);
        s.hostile = [];
        s.shots = [];
      }
    }
    return s;
  },

  draw(ctx, s, colors) {
    s.enemies.forEach((e) => {
      rect(ctx, e.x - 13, e.y - 8, 26, 16, colors.danger);
      rect(ctx, e.x - 5, e.y - 12, 10, 24, colors.danger);
    });
    s.shots.forEach((b) => rect(ctx, b.x - 2, b.y, 4, 10, colors.reward));
    s.hostile.forEach((b) => disc(ctx, b.x, b.y, 4, colors.danger));
    ctx.fillStyle = s.invulnerable ? colors.reward : colors.text; // the ship flashes while it cannot be hit
    ctx.beginPath();
    ctx.moveTo(s.player, 347);
    ctx.lineTo(s.player - 15, 382);
    ctx.lineTo(s.player + 15, 382);
    ctx.closePath();
    ctx.fill();
  },
};
