import { clone, createBase, disc, random, rect, type Base, type Game } from "./common";

interface Brick {
  x: number;
  y: number;
  hp: number;
}
interface Breakout extends Base {
  paddle: number;
  ball: { x: number; y: number; vx: number; vy: number };
  bricks: Brick[];
}

const launch = (x: number) => ({ x, y: 345, vx: 145, vy: -190 });

export const breakout: Game<Breakout> = {
  create(year) {
    const s: Breakout = { ...createBase(year, 640, 400), paddle: 320, ball: launch(320), bricks: [] };
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 10; col++)
        s.bricks.push({ x: 22 + col * 60, y: 35 + row * 27, hp: 1 + Math.floor(random(s) * 3) });
    return s;
  },

  step(prev, input, dt) {
    if (prev.status !== "playing") return prev;
    const s = clone(prev);
    const ball = s.ball;
    const move = input.direction === "left" ? -1 : input.direction === "right" ? 1 : 0;
    s.paddle = Math.max(44, Math.min(596, input.pointer?.x ?? s.paddle + move * dt * 430));
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < 7 || ball.x > 633) {
      ball.x = Math.max(7, Math.min(633, ball.x));
      ball.vx *= -1;
    }
    if (ball.y < 7) {
      ball.y = 7;
      ball.vy = Math.abs(ball.vy);
    }
    if (ball.vy > 0 && ball.y >= 362 && ball.y <= 381 && Math.abs(ball.x - s.paddle) <= 51) {
      ball.y = 361;
      ball.vy = -Math.abs(ball.vy);
      ball.vx = (ball.x - s.paddle) * 4.5; // where it lands on the paddle sets the angle
    }
    const hit = s.bricks.find(
      (b) => ball.x >= b.x - 6 && ball.x <= b.x + 60 && ball.y >= b.y - 6 && ball.y <= b.y + 26,
    );
    if (hit) {
      hit.hp--;
      s.score += s.reward;
      ball.vy *= -1;
      ball.y += Math.sign(ball.vy) * 8;
    }
    s.bricks = s.bricks.filter((b) => b.hp > 0);
    if (!s.bricks.length) s.status = "won";
    else if (ball.y > 410) {
      s.lives--;
      s.ball = launch(s.paddle);
      if (!s.lives) s.status = "lost";
    }
    return s;
  },

  draw(ctx, s, colors) {
    ctx.font = "12px sans-serif";
    s.bricks.forEach((b) => {
      rect(ctx, b.x, b.y, 54, 20, colors.accent);
      ctx.fillStyle = colors.surface;
      ctx.fillText(String(b.hp), b.x + 23, b.y + 15); // remaining hits
    });
    rect(ctx, s.paddle - 44, 372, 88, 9, colors.text);
    disc(ctx, s.ball.x, s.ball.y, 6, colors.reward);
  },
};
