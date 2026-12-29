import { formatNumber } from "../../lib/github/format";
import type { CalendarYear, Dashboard, Pair } from "../../lib/github/types";
import { SOURCES } from "../../lib/github/store";

/** What every tab view receives from the page shell. */
export interface ViewProps {
  data: Dashboard;
  year: CalendarYear;
  params: URLSearchParams;
  /** False while the bundled snapshot is showing and the latest export may still replace it. */
  settled: boolean;
  /** Merge changes into the URL (null or "" removes a key). `replace` avoids adding a history entry. */
  update: (changes: Record<string, string | number | null>, replace?: boolean) => void;
}

/** `value` undefined = not loaded yet: the label and note render at once and the number fills in later. */
export function Metric({ label, value, note }: { label: string; value: number | null | undefined; note?: string }) {
  return (
    <div className="gh-metric">
      <dt>{label}</dt>
      <dd>
        {value === undefined ? <span aria-hidden="true">–</span> : formatNumber(value)}
        {note && <p>{note}</p>}
      </dd>
    </div>
  );
}

export function Metrics({ summary, compact = false }: { summary: Dashboard["summary"] | null; compact?: boolean }) {
  return (
    <dl className="gh-metrics">
      <Metric label="Stars" value={summary?.stars} note="Across public repositories I own" />
      <Metric
        label="Repositories"
        value={summary?.repositories}
        note="Public repositories, excluding forks and archives"
      />
      <Metric label="Contributions" value={summary?.contributions} note="Past 12 months" />
      <Metric label="Current streak" value={summary?.streak.current} note="Consecutive days" />
      {!compact && (
        <>
          <Metric label="Commits" value={summary?.commits} note="Past 12 months" />
          <Metric label="Pull requests" value={summary?.pullRequests} note="Authored to date" />
          <Metric label="Issues" value={summary?.issues} note="Authored to date" />
          <Metric label="Longest streak" value={summary?.streak.longest} note="Consecutive days since joining" />
        </>
      )}
    </dl>
  );
}

export function Pager({
  page,
  pages,
  label,
  onPage,
}: {
  page: number;
  pages: number;
  label: string;
  onPage: (page: number) => void;
}) {
  if (pages < 2) return null;
  return (
    <nav className="gh-toolbar" aria-label={`${label} pages`}>
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)}>
        Previous page
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)}>
        Next page
      </button>
    </nav>
  );
}

export function Unavailable({ name }: { name: string }) {
  return (
    <p role="status">
      {name} is not available in this snapshot. <a href={SOURCES.profile}>View the GitHub profile</a>.
    </p>
  );
}

export function YearSelect({
  years,
  value,
  onChange,
  label = "Contribution year",
}: {
  years: readonly CalendarYear[];
  value: number;
  onChange: (year: string) => void;
  label?: string;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {[...years].reverse().map((y) => (
          <option key={y.year} value={y.year}>
            {y.year}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Horizontal bars scaled to the largest value; every bar also prints its number. */
export function BarChart({
  title,
  values,
  suffix = "",
  note,
  level = 4,
}: {
  title: string;
  values: readonly Pair[];
  suffix?: string;
  note?: string;
  level?: 3 | 4;
}) {
  const max = Math.max(1, ...values.map(([, v]) => v));
  const Heading = level === 3 ? "h3" : "h4";
  return (
    <section className="gh-chart">
      <Heading>{title}</Heading>
      {note && <p className="gh-hint">{note}</p>}
      {values.length ? (
        <ul className="gh-bars" role="list">
          {values.map(([name, value]) => (
            <li key={name}>
              <div>
                <span>{name}</span>
                <strong>
                  {formatNumber(value)}
                  {suffix}
                </strong>
              </div>
              <div className="gh-track" aria-hidden="true">
                <span style={{ width: `${(100 * value) / max}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>No values recorded for this period.</p>
      )}
    </section>
  );
}
