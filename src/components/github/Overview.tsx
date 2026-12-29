import { useEffect, useRef, useState } from "react";
import type { GitHubContent } from "../../content/schemas/github";
import { formatDate, formatNumber, formatPercent, formatRange } from "../../lib/github/format";
import { dayLabel, languageShares, rollingWindow, streaks, type RollingWindow } from "../../lib/github/stats";
import { Metrics, type ViewProps } from "./ui";
import { onLinkClick } from "./url";

type Data = ViewProps["data"];

function SnapshotBody({ data }: { data: Data }) {
  const { summary, reach } = data;
  const shares = languageShares(summary.languages);
  const run = streaks(data.years, summary.streak.asOf);
  const spoken = shares.map((l) => `${l.name} ${formatPercent(l.percent)}`).join(", ");
  const facts: [string, number, string?][] = [
    ["Commits", summary.commits, "past 12 months"],
    ["Pull requests", summary.pullRequests, "lifetime authored"],
    ["Issues", summary.issues, "lifetime authored"],
    ["External repositories", reach.external_total, "lifetime contributed to"],
  ];
  return (
    <>
      <div className="gh-snapshot-main">
        <dl className="gh-snapshot-list">
          {facts.map(([label, value, unit]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {formatNumber(value)}
                {unit && (
                  <>
                    {" "}
                    <span>{unit}</span>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div className="gh-language-share">
          <h3>Repository languages</h3>
          {shares.length ? (
            <>
              <div className="gh-language-bar" role="img" aria-label={`Repository language share: ${spoken}`}>
                {shares.map((l, i) => (
                  <span key={l.name} style={{ width: `${l.percent}%`, background: `var(--gh-lang-${i + 1})` }} />
                ))}
              </div>
              <ul role="list">
                {shares.map((l, i) => (
                  <li key={l.name}>
                    <span
                      className="gh-language-dot"
                      style={{ background: `var(--gh-lang-${i + 1})` }}
                      aria-hidden="true"
                    />
                    <span>{l.name}</span>
                    <strong>{formatPercent(l.percent)}</strong>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>No repository language data is available.</p>
          )}
        </div>
      </div>
      <dl className="gh-snapshot-highlights">
        <div>
          <dt>All-time contributions</dt>
          <dd className="gh-snapshot-value">{formatNumber(run.allTime)}</dd>
          <dd className="gh-snapshot-range">{formatRange(run.coverageStart, run.coverageEnd)}</dd>
        </div>
        <div>
          <dt>Longest streak</dt>
          <dd className="gh-snapshot-value">{formatNumber(summary.streak.longest)}</dd>
          <dd className="gh-snapshot-range">{formatRange(run.longestStart, run.longestEnd)}</dd>
        </div>
      </dl>
    </>
  );
}

/** Headings and labels are static, so they render before the data arrives; the values fill in place afterwards. */
function Snapshot({ data }: { data: Data | null }) {
  return (
    <section className="gh-section gh-panel gh-snapshot" aria-labelledby="github-snapshot-title" aria-busy={!data}>
      <h2 id="github-snapshot-title">GitHub activity snapshot</h2>
      <p className="gh-hint gh-snapshot-date">
        {data && (
          <>
            Snapshot generated <time dateTime={data.generatedAt}>{formatDate(data.generatedAt.slice(0, 10))}</time>
          </>
        )}
      </p>
      {data ? <SnapshotBody data={data} /> : <div className="gh-placeholder gh-placeholder-snapshot" />}
    </section>
  );
}

/** 365 table rows are only worth building once the reader opens the disclosure. */
function DailyCounts({ win }: { win: RollingWindow }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="gh-data-table gh-rolling-table" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>View daily counts for the past year</summary>
      {open && (
        <table>
          <caption>
            {formatDate(win.start)} to {formatDate(win.end)}
          </caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Contributions</th>
            </tr>
          </thead>
          <tbody>
            {win.days.map((d) => (
              <tr key={d.date}>
                <th scope="row">{d.date}</th>
                <td>{d.count === null ? "Unavailable" : formatNumber(d.count)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </details>
  );
}

function RollingBody({ win }: { win: RollingWindow }) {
  // The newest weeks are at the right edge; on a narrow screen start there instead of in the oldest weeks.
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);
  return (
    <>
      {!win.complete && <p className="gh-hint">Some dates are unavailable and are not counted as zero.</p>}
      <p className="gh-heatmap-scroll-hint">Scroll horizontally to see the full year.</p>
      <div
        ref={scroller}
        className="gh-heatmap-scroll"
        role="region"
        aria-label="Rolling contribution calendar"
        tabIndex={0}
      >
        <div className="gh-heatmap" style={{ ["--heatmap-weeks" as string]: win.weeks }}>
          <div className="gh-heatmap-months" aria-hidden="true">
            {win.months.map((m, i) => (
              <span
                key={`${m.label}-${i}`}
                className={m.hidden ? "visually-hidden" : undefined}
                style={{ gridColumnStart: m.column }}
              >
                {m.label}
              </span>
            ))}
          </div>
          <div className="gh-heatmap-body">
            <div className="gh-heatmap-weekdays" aria-hidden="true">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>
            <div
              className="gh-heatmap-grid"
              role="group"
              aria-label="One cell per day, darker means more contributions"
            >
              {win.cells.map((c) => {
                if (c.outside) return <span key={c.date} className="is-outside" />;
                const label = c.count === null ? `${c.date}: unavailable` : dayLabel({ date: c.date, count: c.count });
                return (
                  <span
                    key={c.date}
                    role="img"
                    className={c.level === null ? "is-unavailable" : `gh-level-${c.level}`}
                    title={label}
                    aria-label={label}
                  />
                );
              })}
            </div>
          </div>
          <div className="gh-heatmap-legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((n) => (
              <i key={n} className={`gh-level-${n}`} aria-hidden="true" />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
      <DailyCounts win={win} />
    </>
  );
}

/** Each figure appears once on this tab: the 12-month total is in "At a glance", and this panel only shows the daily pattern. */
function Rolling({ data }: { data: Data | null }) {
  const win = data && rollingWindow(data.years, data.summary.streak.asOf);
  return (
    <section className="gh-section gh-panel" aria-labelledby="rolling-contributions-title" aria-busy={!win}>
      <div className="gh-section-heading">
        <h2 id="rolling-contributions-title">Contribution activity</h2>
        <a href="/github/?tab=activity" onClick={onLinkClick}>
          Explore contribution history
        </a>
      </div>
      {win ? <RollingBody win={win} /> : <div className="gh-placeholder gh-placeholder-heatmap" />}
    </section>
  );
}

/**
 * The default tab. It also renders with `data = null` (what the server sends, and what the first client render must
 * match): static headings and labels paint at once and are updated in place when the numbers arrive.
 */
export default function Overview({ data, head }: { data: Data | null; head: GitHubContent["tabs"][number] }) {
  return (
    <div className="gh-overview" data-pending={data ? undefined : ""}>
      <section className="gh-section">
        <h2>{head.heading}</h2>
        <p>{head.answer}</p>
        <Metrics summary={data?.summary ?? null} compact />
        <p className="gh-hint gh-scope">{data?.scope}</p>
      </section>
      <Snapshot data={data} />
      <Rolling data={data} />
    </div>
  );
}
