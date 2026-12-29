import type { GameId } from "../params";
import type { Base, Game } from "./common";

/** Each engine loads on demand, so only the game being played is downloaded. */
export const loadGame: Record<GameId, () => Promise<Game>> = {
  snake: async () => (await import("./snake")).snake as unknown as Game,
  pacman: async () => (await import("./pacman")).pacman as unknown as Game,
  breakout: async () => (await import("./breakout")).breakout as unknown as Game,
  galaga: async () => (await import("./galaga")).galaga as unknown as Game,
  bomberman: async () => (await import("./bomberman")).bomberman as unknown as Game,
  puzzle: async () => (await import("./puzzle")).puzzle as unknown as Game,
  minesweeper: async () => (await import("./minesweeper")).minesweeper as unknown as Game,
};

export type { Base, Game };
