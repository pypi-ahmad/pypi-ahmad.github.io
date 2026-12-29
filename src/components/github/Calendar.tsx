import { useId, type KeyboardEvent } from "react";
import { MONTH_NAMES, formatDate, formatNumber, pluralContribution } from "../../lib/github/format";
import { dayLabel } from "../../lib/github/stats";
import type { CalendarYear } from "../../lib/github/types";

interface Props {
  year: CalendarYear;
  view: "calendar" | "3d";
  onViewChange: (view: "calendar" | "3d") => void;
  selectedDate: string | null;
  onDateChange: (date: string) => void;
}

/** Contribution history for one year: a month-by-month day picker (or isometric view) plus an exact-count table. */
export default function Calendar({ year, view, onViewChange, selectedDate, onDateChange }: Props) {
  const id = useId();
  const days = year.days;
  const selected = days.find((d) => d.date === selectedDate) ?? days.at(-1);
  if (!days.length) return <p>No contribution dates are available. Choose another year.</p>;

  const move = (event: KeyboardEvent, index: number) => {
    const step: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -index,
      End: days.length - index - 1,
    };
    const delta = step[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const target = days[Math.min(days.length - 1, Math.max(0, index + delta))];
    if (!target) return;
    onDateChange(target.date);
    document.getElementById(`${id}-${target.date}`)?.focus();
  };

  const months = MONTH_NAMES.map((month, i) => ({
    month,
    days: days.filter((d) => new Date(`${d.date}T00:00:00Z`).getUTCMonth() === i),
  })).filter((m) => m.days.length);
  const jan1 = Date.UTC(year.year, 0, 1);
  const jan1Weekday = new Date(jan1).getUTCDay();

  return (
    <div className="gh-calendar">
      <div className="gh-toolbar">
        <p>
          <strong>{formatNumber(year.total)}</strong> {year.total === 1 ? "contribution" : "contributions"} in{" "}
          {year.year}
        </p>
        <div className="gh-segments">
          <button type="button" aria-pressed={view === "calendar"} onClick={() => onViewChange("calendar")}>
            Calendar
          </button>
          <button type="button" aria-pressed={view === "3d"} onClick={() => onViewChange("3d")}>
            3D view
          </button>
        </div>
      </div>
      {year.total === 0 && <p>No contributions recorded this year. Choose another year to explore more activity.</p>}
      {view === "3d" && (
        <svg
          className="gh-isometric"
          viewBox="0 0 900 380"
          role="img"
          aria-label={`Isometric contribution history for ${year.year}. Exact values are in the calendar and table below.`}
        >
          {days.map((d) => {
            const offset = Math.round((+new Date(`${d.date}T00:00:00Z`) - jan1) / 864e5) + jan1Weekday;
            const week = Math.floor(offset / 7);
            const weekday = offset % 7;
            const x = 120 + week * 13 - weekday * 13;
            const y = 75 + week * 3.5 + weekday * 8;
            const h = 3 + d.level * 12;
            return (
              <g key={d.date} className={`gh-level-${d.level}${selected?.date === d.date ? " gh-cube-selected" : ""}`}>
                <title>{dayLabel(d)}</title>
                <path d={`M${x},${y} l12,3.5 v${h} l-12,-3.5z`} className="gh-cube-side" />
                <path d={`M${x + 12},${y + 3.5} l12,-8 v${h} l-12,8z`} className="gh-cube-side" />
                <path d={`M${x},${y} l12,-8 12,3.5 -12,8z`} />
              </g>
            );
          })}
        </svg>
      )}
      <p className="gh-hint">Select a date for its count. Use arrow keys to move between dates.</p>
      <div className="gh-months">
        {months.map((m) => (
          <section className="gh-month" key={m.month} aria-label={`${m.month} ${year.year}`}>
            <h3>{m.month}</h3>
            <div className="gh-days">
              {m.days.map((d, i) => (
                <button
                  key={d.date}
                  id={`${id}-${d.date}`}
                  type="button"
                  className={`gh-day gh-level-${d.level}`}
                  style={i === 0 ? { gridColumnStart: new Date(`${d.date}T00:00:00Z`).getUTCDay() + 1 } : undefined}
                  aria-label={`${formatDate(d.date)}: ${pluralContribution(d.count)}`} /* contains the visible day number */
                  aria-pressed={selected?.date === d.date}
                  title={dayLabel(d)}
                  tabIndex={selected?.date === d.date ? 0 : -1}
                  onClick={() => onDateChange(d.date)}
                  onKeyDown={(e) => move(e, days.indexOf(d))}
                >
                  {Number(d.date.slice(-2))}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="gh-day-detail" role="status" aria-atomic="true">
        {selected ? dayLabel(selected) : "Select a contribution date."}
      </p>
      <details className="gh-data-table">
        <summary>View exact daily counts</summary>
        {months.map((m) => (
          <table key={m.month}>
            <caption>
              {m.month} {year.year}
            </caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Contributions</th>
              </tr>
            </thead>
            <tbody>
              {m.days.map((d) => (
                <tr key={d.date}>
                  <th scope="row">{d.date}</th>
                  <td>{formatNumber(d.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </details>
    </div>
  );
}
