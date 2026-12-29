import { useEffect, useMemo, useRef, useState } from "react";
import type { GitHubContent } from "../../content/schemas/github";
import {
  ACHIEVEMENTS,
  clearProgress,
  dailyChallenge,
  loadProgress,
  recordRun,
  type Run,
} from "../../lib/github/arcade";
import type { PlayableYear } from "../../lib/github/games/common";
import { GAME_IDS, type GameId } from "../../lib/github/params";
import GamePanel from "./GamePanel";
import { YearSelect, type ViewProps } from "./ui";

const todayUtc = () => new Date().toISOString().slice(0, 10);
const isGame = (v: string | null): v is GameId => GAME_IDS.some((g) => g === v);

export default function Arcade({
  data,
  year,
  params,
  update,
  settled,
  games,
}: ViewProps & Pick<GitHubContent, "games">) {
  const [today, setToday] = useState(todayUtc);
  const [progress, setProgress] = useState(loadProgress);
  const progressRef = useRef(progress);
  const [message, setMessage] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const mode = params.get("mode") === "daily" ? "daily" : "free";
  const challengeParam = params.get("challenge");
  const latest = dailyChallenge(challengeParam, today);
  const [daily, setDaily] = useState(latest);
  const requested = params.get("game");
  const game = mode === "daily" ? daily.game : isGame(requested) ? requested : "snake";

  useEffect(() => {
    const timer = setInterval(() => setToday(todayUtc()), 30_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => setDaily(dailyChallenge(challengeParam)), [challengeParam]);
  useEffect(() => {
    if (mode === "daily" && challengeParam !== daily.date) update({ challenge: daily.date }, true);
    // `update` changes identity on every render; the two inputs above are what matter.
  }, [mode, daily.date]);

  const identity = mode === "daily" ? daily.identity : `free:${year.year}:${data.generatedAt}:v1`;
  // Daily games ignore the contribution data: one fixed day and the shared seed, so every visitor gets the same layout.
  const playable: PlayableYear = useMemo(
    () =>
      mode === "daily"
        ? { year: 2000, days: [{ date: "2000-01-01", count: 1 }], total: 1, challengeSeed: daily.seed }
        : year,
    [mode, daily.seed, year],
  );

  const onComplete = (run: Run) => {
    const before = progressRef.current;
    const next = recordRun(run, before);
    progressRef.current = next;
    setProgress(next);
    const unlocked = next.achievements.filter((a) => !before.achievements.includes(a));
    setMessage(
      unlocked.length ? `Achievement unlocked: ${unlocked.map((a) => ACHIEVEMENTS[a]).join("; ")}.` : "Run completed.",
    );
  };

  const clear = () => {
    const ok = clearProgress();
    if (ok) {
      const empty = loadProgress();
      progressRef.current = empty;
      setProgress(empty);
      setResetKey((n) => n + 1);
    }
    setConfirming(false);
    setMessage(
      ok
        ? "Arcade progress cleared on this browser."
        : "Unable to clear saved progress. Check browser storage permissions and try again.",
    );
  };

  const gameName = (id: GameId) => games.find((g) => g.id === id)?.name;

  return (
    <section className="gh-section">
      <div className="gh-filter-grid">
        <label>
          Play mode
          <select
            value={mode}
            onChange={(e) => {
              setDaily(latest);
              // Daily games ignore the year and the chosen game, so their parameters leave the URL.
              update(
                e.target.value === "daily"
                  ? { mode: "daily", challenge: latest.date, year: null, game: null }
                  : { mode: e.target.value, challenge: null },
              );
            }}
          >
            <option value="free">Contribution free play</option>
            <option value="daily">Daily challenge</option>
          </select>
        </label>
        {mode === "free" && <YearSelect years={data.years} value={year.year} onChange={(y) => update({ year: y })} />}
      </div>
      {mode === "daily" && (
        <div className="gh-panel">
          <h3>Daily challenge · {daily.date} UTC</h3>
          <p>
            {gameName(daily.game)} · Same date, engine version, and starting layout for every visitor. Unlimited
            retries.
          </p>
          {daily.date !== today && (
            <button
              type="button"
              onClick={() => {
                const current = dailyChallenge(today);
                setDaily(current);
                update({ challenge: today });
              }}
            >
              Play today’s challenge
            </button>
          )}
        </div>
      )}
      <GamePanel
        key={`${mode}:${mode === "daily" ? identity : year.year}:${resetKey}`}
        year={playable}
        snapshot={mode === "daily" ? identity : data.generatedAt}
        game={game}
        games={games}
        locked={mode === "daily"}
        ready={mode === "daily" || settled}
        runContext={{ mode, identity, challenge: mode === "daily" ? daily.date : null }}
        onGameChange={(id) => update({ game: id })}
        onComplete={onComplete}
      />
      <p role="status">{message}</p>
      <section className="gh-panel gh-section">
        <h3>Local achievements</h3>
        <ul className="gh-achievements">
          {(Object.entries(ACHIEVEMENTS) as [keyof typeof ACHIEVEMENTS, string][]).map(([id, label]) => (
            <li key={id}>
              {progress.achievements.includes(id) ? "Unlocked" : "Locked"} — {label}
            </li>
          ))}
        </ul>
        <h3>Recent game history</h3>
        <p>
          Latest 100 completed runs. Free-play scores are comparable only within the same contribution snapshot; daily
          scores use fixed scoring.
        </p>
        {progress.runs.length ? (
          <details>
            <summary>View completed runs ({progress.runs.length})</summary>
            <ol className="gh-event-list" role="list">
              {progress.runs.map((run) => {
                const bestScore = Math.max(
                  ...progress.runs
                    .filter((r) => r.game === run.game && r.identity === run.identity)
                    .map((r) => r.score),
                );
                return (
                  <li key={run.id}>
                    <strong>{gameName(run.game)}</strong> ·{" "}
                    {run.mode === "daily" ? `Daily ${run.challenge}` : "Free play"} · {run.score} points ·{" "}
                    {run.outcome === "won" ? "Won" : "Finished"}
                    {run.score === bestScore && " · Best in retained history"}
                    <p className="gh-hint">
                      {run.finishedAt.slice(0, 19).replace("T", " ")} UTC · {run.identity}
                    </p>
                  </li>
                );
              })}
            </ol>
          </details>
        ) : (
          <p>No completed runs yet. Select Play and finish a game to start your history.</p>
        )}
        {confirming ? (
          <div role="group" aria-label="Confirm clearing arcade progress">
            <p>
              Clear all saved arcade scores, completed runs, and achievements on this browser? This cannot be undone.
            </p>
            <button type="button" className="gh-danger-button" onClick={clear}>
              Clear all arcade progress
            </button>
            <button type="button" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)}>
            Clear arcade progress
          </button>
        )}
      </section>
    </section>
  );
}
