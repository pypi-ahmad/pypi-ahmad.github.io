import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { GitHubContent } from "../../content/schemas/github";
import { bestKey, loadBest, saveBest, type Run } from "../../lib/github/arcade";
import { formatNumber } from "../../lib/github/format";
import {
  MINE_BOARD as SIZE,
  type Base,
  type Colors,
  type Dir,
  type Game,
  type Input,
  type PlayableYear,
  type Status,
} from "../../lib/github/games/common";
import { loadGame } from "../../lib/github/games";
import type { Cell } from "../../lib/github/games/minesweeper";
import type { GameId } from "../../lib/github/params";
import { useThemeMode } from "./theme";

type GameInfo = GitHubContent["games"][number];

interface Props {
  year: PlayableYear;
  snapshot: string;
  game: GameId;
  games: readonly GameInfo[];
  locked: boolean;
  /** Free play waits for the final contribution data: a late replacement would reset a run in progress. */
  ready: boolean;
  runContext: { mode: Run["mode"]; identity: string; challenge: string | null };
  onGameChange: (id: GameId) => void;
  onComplete: (run: Run) => void;
}

interface Held extends Input {
  releaseDirection?: boolean; // key or button already let go; clear once a tick has seen it
  releaseAction?: boolean;
}

const KEY_DIRECTION: Record<string, Dir> = {
  ArrowUp: "up",
  w: "up",
  ArrowDown: "down",
  s: "down",
  ArrowLeft: "left",
  a: "left",
  ArrowRight: "right",
  d: "right",
};
const STATUS_TEXT: Record<Status | "loading", string> = {
  ready: "Ready",
  playing: "Playing",
  paused: "Paused — resume when ready",
  won: "Challenge complete",
  lost: "Game over — restart to try again",
  loading: "Loading game…",
};
const OVERLAY_TEXT: Record<Exclude<Status, "playing">, string> = {
  ready: "Ready to play",
  paused: "Paused",
  won: "Challenge complete",
  lost: "Game over",
};
const COLOR_NAMES = ["surface", "text", "muted", "accent", "danger", "reward"] as const;
const ARROWS: Record<Dir, string> = { up: "↑", down: "↓", left: "←", right: "→" };
const keyOf = (event: KeyboardEvent | globalThis.KeyboardEvent) =>
  event.key.length === 1 ? event.key.toLowerCase() : event.key;

export default function GamePanel({
  year,
  snapshot,
  game,
  games,
  locked,
  ready,
  runContext,
  onGameChange,
  onComplete,
}: Props) {
  const info = games.find((g) => g.id === game) ?? (games[0] as GameInfo);
  const theme = useThemeMode();
  const [view, setView] = useState<Base | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [best, setBest] = useState(0);
  const [flagging, setFlagging] = useState(false);
  const [focusCell, setFocusCell] = useState(0);

  const engine = useRef<Game | null>(null);
  const live = useRef<Base | null>(null); // latest state; React state only mirrors what the page text needs
  const held = useRef<Held>({});
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const colors = useRef<Colors | null>(null);
  const run = useRef<{ id: string; recorded: boolean } | null>(null);
  const yearRef = useRef(year);
  yearRef.current = year;

  const key = bestKey(game, year.year, snapshot);
  const status: Status | "loading" = view?.status ?? "loading";
  const hasData = year.total > 0;

  const commit = useCallback((next: Base) => {
    live.current = next;
    setView(next);
  }, []);

  const draw = useCallback((state: Base | null) => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !state || !engine.current || !colors.current) return;
    const c = colors.current;
    ctx.setTransform(el.width / state.width, 0, 0, el.height / state.height, 0, 0);
    ctx.fillStyle = c.surface;
    ctx.fillRect(0, 0, state.width, state.height);
    engine.current.draw(ctx, state, c);
    if (state.status !== "playing") {
      ctx.fillStyle = c.surface;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(0, state.height * 0.4, state.width, state.height * 0.2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.text;
      ctx.font = `600 ${state.width / 25}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(OVERLAY_TEXT[state.status], state.width / 2, state.height * 0.52);
      ctx.textAlign = "start";
    }
  }, []);

  const pause = useCallback(() => {
    if (live.current?.status === "playing") commit({ ...live.current, status: "paused" });
    held.current = {};
  }, [commit]);

  // Load the engine for this game and show its first frame, not yet running.
  useEffect(() => {
    let cancelled = false;
    engine.current = null;
    live.current = null;
    held.current = {};
    setView(null);
    setFailed(false);
    setFlagging(false);
    setFocusCell(0);
    setBest(loadBest(key));
    loadGame[game]()
      .then((mod) => {
        if (cancelled) return;
        engine.current = mod;
        commit({ ...mod.create(yearRef.current), status: "ready" });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      held.current = {};
    };
    // `key` covers game, year and snapshot; yearRef always holds the current year.
  }, [game, key, attempt, commit]);

  // Pause whenever the player looks away: tab hidden, window blurred, or the board scrolled out of view.
  useEffect(() => {
    const onHide = () => document.hidden && pause();
    const onKeyUp = (e: globalThis.KeyboardEvent) => {
      const k = keyOf(e);
      if (KEY_DIRECTION[k] && KEY_DIRECTION[k] === held.current.direction) held.current.releaseDirection = true;
      if (k === " ") held.current.releaseAction = true;
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("blur", pause);
    window.addEventListener("keyup", onKeyUp);
    const observer = new IntersectionObserver((entries) => entries.some((e) => !e.isIntersecting) && pause());
    if (stage.current) observer.observe(stage.current);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("blur", pause);
      window.removeEventListener("keyup", onKeyUp);
      observer.disconnect();
    };
  }, [game, status === "loading", pause]);

  // Canvas colours come from CSS variables so they follow the theme.
  useEffect(() => {
    if (stage.current) {
      // A custom property holding light-dark() or color-mix() is not a colour the canvas can parse, so let the
      // browser resolve each one through a real `color` declaration on a throwaway element.
      const probe = document.createElement("span");
      stage.current.append(probe);
      colors.current = Object.fromEntries(
        COLOR_NAMES.map((n) => {
          probe.style.color = `var(--gh-game-${n})`;
          return [n, getComputedStyle(probe).color];
        }),
      ) as unknown as Colors;
      probe.remove();
    }
    draw(live.current);
  }, [view, theme, draw]);

  // The animation frame loop (Minesweeper is turn-based and has none).
  useEffect(() => {
    if (status !== "playing" || game === "minesweeper") return;
    let frame = 0;
    let last: number | undefined;
    const tick = (time: number) => {
      const current = live.current;
      if (!engine.current || current?.status !== "playing") return;
      const dt = last === undefined ? 0 : Math.min(0.04, (time - last) / 1000);
      last = time;
      const next = engine.current.step(current, held.current, dt);
      live.current = next;
      draw(next);
      // Releases are applied after a tick has consumed them, so a quick tap is never lost between frames.
      const h = held.current;
      if (h.releaseDirection && (next.clock === 0 || next.clock < current.clock)) {
        h.direction = undefined;
        h.releaseDirection = false;
      }
      if (h.releaseAction) {
        h.action = false;
        h.releaseAction = false;
      }
      if (
        next.score !== current.score ||
        next.lives !== current.lives ||
        next.status !== current.status ||
        next.wave !== current.wave
      )
        setView(next);
      if (next.status === "playing") frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, game, draw]);

  // Finished: keep the best score and report the run once.
  useEffect(() => {
    if (!view || (view.status !== "won" && view.status !== "lost")) return;
    setBest(saveBest(key, view.score));
    const current = run.current;
    if (current && !current.recorded) {
      current.recorded = true;
      onComplete({
        id: current.id,
        game,
        mode: runContext.mode,
        identity: runContext.identity,
        challenge: runContext.challenge,
        score: view.score,
        outcome: view.status,
        finishedAt: new Date().toISOString(),
      });
    }
    // Only a change of outcome or score counts as finishing.
  }, [view?.status, view?.score]);

  // Minesweeper is played from its cells, so keyboard focus goes to one; the other games take keys on the board itself.
  const focusBoard = () =>
    game === "minesweeper"
      ? stage.current?.querySelector<HTMLElement>(`[data-cell="${focusCell}"]`)?.focus()
      : stage.current?.focus();

  const start = () => {
    if (!engine.current || !hasData || !ready) return;
    held.current = {};
    run.current = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      recorded: false,
    };
    setBest(loadBest(key));
    commit(engine.current.create(year));
    focusBoard();
  };

  const resume = () => {
    if (live.current) commit({ ...live.current, status: "playing" });
    focusBoard();
  };

  // One-off step, used by keyboard activation of the on-screen buttons (a pointer press is handled by the held input instead).
  const nudge = (input: Input, dt: number) => {
    if (!engine.current || live.current?.status !== "playing") return;
    const next = engine.current.step(live.current, input, dt);
    commit(next);
    draw(next);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      pause();
      return;
    }
    if (status !== "playing" || game === "minesweeper") return;
    const k = keyOf(event);
    const direction = KEY_DIRECTION[k];
    if (!direction && k !== " ") return;
    if (k === " " && (event.target as HTMLElement).tagName === "BUTTON") return; // let a focused button handle Space
    event.preventDefault();
    held.current.pointer = undefined;
    if (direction) {
      held.current.direction = direction;
      held.current.releaseDirection = false;
    } else {
      held.current.action = true;
      held.current.releaseAction = false;
    }
  };

  const aim = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!live.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    held.current.pointer = {
      x: ((event.clientX - box.left) / box.width) * live.current.width,
      y: ((event.clientY - box.top) / box.height) * live.current.height,
    };
  };

  const reveal = (cell: number, flag = flagging) => {
    if (live.current?.status === "playing" && engine.current)
      commit(engine.current.step(live.current, { cell, flag }, 0));
  };

  const onCellKey = (event: KeyboardEvent<HTMLButtonElement>, cell: number) => {
    const delta = { ArrowUp: -SIZE, ArrowDown: SIZE, ArrowLeft: -1, ArrowRight: 1 }[event.key as "ArrowUp"];
    if (delta !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      const next = Math.max(0, Math.min(SIZE * SIZE - 1, cell + delta));
      setFocusCell(next);
      stage.current?.querySelector<HTMLElement>(`[data-cell="${next}"]`)?.focus();
    } else if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      reveal(cell, true);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      reveal(cell, false);
    }
  };

  // The pointer can already be gone (cancelled by a scroll, or lifted) when capture is asked for; the press still counts.
  const capture = (e: ReactPointerEvent<HTMLElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* nothing to capture */
    }
  };
  const cells = (view as (Base & { cells?: Cell[] }) | null)?.cells;
  const pointerButton = (patch: () => void, release: () => void) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      patch();
      capture(e);
    },
    onPointerUp: release,
    onPointerCancel: release,
  });

  return (
    <div
      className="gh-arcade"
      onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && pause()}
    >
      <div className="gh-game-picker">
        {games
          .filter((g) => !locked || g.id === game)
          .map((g) => (
            <button
              type="button"
              key={g.id}
              aria-pressed={game === g.id}
              onClick={() => g.id !== game && onGameChange(g.id)}
            >
              {g.name}
            </button>
          ))}
      </div>
      <h3>{info.name}</h3>
      <p id="game-instructions">{info.instructions} Escape pauses the game.</p>
      {!hasData && <p>No contributions recorded in {year.year}. Choose another contribution year above to play.</p>}
      {failed ? (
        <p role="status">
          Unable to load this game. Retry loading it.{" "}
          <button type="button" onClick={() => setAttempt((n) => n + 1)}>
            Retry game
          </button>
        </p>
      ) : (
        <>
          <p role="status" aria-atomic="true">
            {STATUS_TEXT[status]}
          </p>
          <div className="gh-game-score">
            <span>
              Score <strong>{formatNumber(view?.score ?? 0)}</strong>
            </span>
            <span>
              Personal best <strong>{formatNumber(best)}</strong>
            </span>
            {view && ["pacman", "breakout", "galaga"].includes(game) && (
              <span>
                Lives <strong>{view.lives}</strong>
              </span>
            )}
            {!!view?.wave && <span>Wave {view.wave}/3</span>}
          </div>
          <div className="gh-game-controls">
            <button type="button" className="gh-button" disabled={!view || !hasData || !ready} onClick={start}>
              {status === "ready" || status === "loading" ? "Play" : "Restart"}
            </button>
            {status === "playing" && (
              <button type="button" onClick={pause}>
                Pause
              </button>
            )}
            {status === "paused" && (
              <button type="button" onClick={resume}>
                Resume
              </button>
            )}
          </div>
          {view && (
            <div
              className="gh-game-stage"
              ref={stage}
              tabIndex={0}
              role="group"
              aria-label={`${info.name} game board`}
              aria-describedby="game-instructions"
            >
              {game === "minesweeper" && cells ? (
                <div className="gh-mines">
                  {cells.map((cell, i) => {
                    const open = cell.open || (status === "lost" && cell.mine);
                    const label = open
                      ? cell.mine
                        ? "Mine"
                        : `${cell.count} adjacent mines`
                      : cell.flag
                        ? "Flagged"
                        : "Hidden";
                    return (
                      <button
                        type="button"
                        key={i}
                        className={`gh-mine${open ? " is-open" : ""}`}
                        data-cell={i}
                        tabIndex={focusCell === i ? 0 : -1}
                        aria-label={`Row ${Math.floor(i / SIZE) + 1}, column ${(i % SIZE) + 1}: ${label}`}
                        aria-disabled={status !== "playing"}
                        onFocus={() => setFocusCell(i)}
                        onClick={() => reveal(i)}
                        onKeyDown={(e) => onCellKey(e, i)}
                      >
                        {open ? (cell.mine ? "✕" : cell.count || "·") : cell.flag ? "⚑" : "·"}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <canvas
                  ref={canvas}
                  width={1000}
                  height={Math.round((1000 * view.height) / view.width)}
                  aria-label={`${info.name}: ${info.target}`}
                  onPointerDown={(e) => {
                    stage.current?.focus();
                    aim(e);
                    capture(e);
                  }}
                  onPointerMove={(e) => e.buttons && aim(e)}
                  onPointerUp={() => (held.current.pointer = undefined)}
                  onPointerCancel={() => (held.current.pointer = undefined)}
                >
                  Use a browser with Canvas support to play this game.
                </canvas>
              )}
            </div>
          )}
          {game === "minesweeper" ? (
            <div className="gh-segments">
              <button type="button" aria-pressed={!flagging} onClick={() => setFlagging(false)}>
                Reveal
              </button>
              <button type="button" aria-pressed={flagging} onClick={() => setFlagging(true)}>
                Flag
              </button>
            </div>
          ) : (
            <div className="gh-game-touch">
              <div className="gh-dpad">
                {([null, "up", null, "left", "down", "right"] as const).map((dir, i) =>
                  dir ? (
                    <button
                      type="button"
                      key={dir}
                      aria-label={`Move ${dir}`}
                      disabled={status !== "playing"}
                      {...pointerButton(
                        () => {
                          held.current.pointer = undefined;
                          held.current.direction = dir;
                          held.current.releaseDirection = false;
                        },
                        () => (held.current.releaseDirection = true),
                      )}
                      onClick={(e) =>
                        e.detail === 0 &&
                        nudge({ direction: dir }, ["snake", "pacman", "bomberman"].includes(game) ? 0.16 : 0.04)
                      }
                    >
                      {ARROWS[dir]}
                    </button>
                  ) : (
                    <span key={i} />
                  ),
                )}
              </div>
              {info.action && (
                <button
                  type="button"
                  disabled={status !== "playing"}
                  {...pointerButton(
                    () => {
                      held.current.action = true;
                      held.current.releaseAction = false;
                    },
                    () => (held.current.releaseAction = true),
                  )}
                  onClick={(e) => e.detail === 0 && nudge({ ...held.current, action: true }, 0.016)}
                >
                  {info.action}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
