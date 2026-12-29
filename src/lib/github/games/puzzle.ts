import { clone, createBase, disc, random, type Base, type Game, type Point } from "./common";

interface Bubble {
  row: number;
  col: number;
  color: number; // 0..3, drawn as the numbers 1..4
}
interface Shot extends Point {
  vx: number;
  vy: number;
  color: number;
}
interface Puzzle extends Base {
  bubbles: Bubble[];
  shot: Shot | null;
  angle: number;
  misses: number;
  nextColor: number;
}

const COLS = 10;
export const center = (b: Bubble): Point => ({ x: 30 + b.col * 42 + (b.row % 2) * 21, y: 30 + b.row * 36 });
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Bubbles reachable from `from` through touching bubbles (same colour only when `sameColor`). */
function connected(all: Bubble[], from: Bubble[], sameColor: boolean): Set<Bubble> {
  const seen = new Set(from);
  const queue = [...from];
  for (let b = queue.shift(); b; b = queue.shift())
    for (const other of all)
      if (!seen.has(other) && (!sameColor || other.color === b.color) && gap(center(b), center(other)) < 44) {
        seen.add(other);
        queue.push(other);
      }
  return seen;
}
const pickColor = (s: Puzzle): number =>
  s.bubbles.length ? (s.bubbles[Math.floor(random(s) * s.bubbles.length)]?.color ?? 0) : 0;

export const puzzle: Game<Puzzle> = {
  create(year) {
    const s: Puzzle = {
      ...createBase(year, 480, 500),
      lives: 1,
      bubbles: [],
      shot: null,
      angle: 0,
      misses: 0,
      nextColor: 0,
    };
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < COLS; col++) s.bubbles.push({ row, col, color: Math.floor(random(s) * 4) });
    s.nextColor = pickColor(s);
    return s;
  },

  step(prev, input, dt) {
    if (prev.status !== "playing") return prev;
    const s = clone(prev);
    const turn = input.direction === "left" ? -1 : input.direction === "right" ? 1 : 0;
    s.angle = Math.max(
      -1.15,
      Math.min(
        1.15,
        input.pointer
          ? Math.atan2(input.pointer.x - 240, Math.max(1, 465 - input.pointer.y))
          : s.angle + turn * dt * 1.7,
      ),
    );
    if (!s.shot && input.action)
      s.shot = { x: 240, y: 465, vx: Math.sin(s.angle) * 340, vy: -Math.cos(s.angle) * 340, color: s.nextColor };
    const shot = s.shot;
    if (!shot) return s;

    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    if (shot.x < 20 || shot.x > 460) {
      shot.x = Math.max(20, Math.min(460, shot.x));
      shot.vx *= -1;
    }
    if (shot.y > 20 && !s.bubbles.some((b) => gap(center(b), shot) < 39)) return s; // still flying

    // Snap to the nearest empty slot.
    const slots: Bubble[] = [];
    for (let row = 0; row <= 11; row++)
      for (let col = 0; col < COLS; col++)
        if (!s.bubbles.some((b) => b.row === row && b.col === col)) slots.push({ row, col, color: shot.color });
    slots.sort((a, b) => gap(center(a), shot) - gap(center(b), shot));
    const slot = slots[0];
    if (!slot) {
      s.status = "lost";
      return s;
    }
    s.bubbles.push(slot);
    const group = connected(s.bubbles, [slot], true);
    if (group.size >= 3) {
      s.bubbles = s.bubbles.filter((b) => !group.has(b));
      const anchored = connected(
        s.bubbles,
        s.bubbles.filter((b) => b.row === 0),
        false,
      );
      s.score += (group.size + s.bubbles.length - anchored.size) * s.reward; // popped + dropped bubbles
      s.bubbles = s.bubbles.filter((b) => anchored.has(b));
    } else if (++s.misses === 5) {
      s.bubbles.forEach((b) => b.row++); // the ceiling lowers after five unmatched shots
      for (let col = 0; col < COLS; col++) s.bubbles.push({ row: 0, col, color: Math.floor(random(s) * 4) });
      s.misses = 0;
    }
    s.shot = null;
    s.nextColor = pickColor(s);
    if (!s.bubbles.length) s.status = "won";
    else if (s.bubbles.some((b) => center(b).y >= 420)) s.status = "lost";
    return s;
  },

  draw(ctx, s, colors) {
    const palette = [colors.accent, colors.reward, colors.danger, colors.text];
    const bubble = (at: Point, color: number) => {
      disc(ctx, at.x, at.y, 19, palette[color] ?? colors.text);
      ctx.fillStyle = colors.surface;
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(String(color + 1), at.x - 5, at.y + 5); // the number is the non-colour cue
    };
    s.bubbles.forEach((b) => bubble(center(b), b.color));
    if (s.shot) bubble(s.shot, s.shot.color);
    bubble({ x: 240, y: 465 }, s.nextColor);
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(240, 465);
    ctx.lineTo(240 + Math.sin(s.angle) * 65, 465 - Math.cos(s.angle) * 65);
    ctx.stroke();
    ctx.strokeStyle = colors.danger;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.lineTo(480, 420);
    ctx.stroke();
    ctx.setLineDash([]);
  },
};
