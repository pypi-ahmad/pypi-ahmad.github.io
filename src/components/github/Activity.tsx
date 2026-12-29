import { useState } from "react";
import { MONTH_NAMES, formatNumber } from "../../lib/github/format";
import {
  MIN_BASE_FOR_PERCENT,
  compareYears,
  paginate,
  percentChange,
  summariseMarkdown,
  summariseYear,
} from "../../lib/github/stats";
import type { Dashboard } from "../../lib/github/types";
import Calendar from "./Calendar";
import { BarChart, Metric, Metrics, Pager, Unavailable, YearSelect, type ViewProps } from "./ui";

function Advanced({ data }: { data: Dashboard }) {
  const { reach, coding, distribution, summary } = data;
  const stars = reach.star_series;
  const top = Math.max(1, ...stars.map(([, v]) => v));
  const points = stars
    .map(([, v], i) => `${8 + (584 * i) / Math.max(1, stars.length - 1)},${150 - (138 * v) / top}`)
    .join(" ");
  return (
    <div className="gh-advanced">
      <section className="gh-panel">
        <h3>Reach and collaboration</h3>
        <p className="gh-hint">Lifetime totals; repository counts use the scope below.</p>
        <dl className="gh-metrics">
          <Metric label="Forks" value={reach.forks} />
          <Metric label="Watchers" value={reach.watchers} />
          <Metric label="PR reviews" value={reach.reviews} />
          <Metric
            label="Merged pull requests"
            value={reach.merged_pull_requests}
            note={`Of ${formatNumber(reach.pull_requests)} authored`}
          />
          <Metric label="Open issues" value={reach.open_issues} />
          <Metric label="Closed issues" value={reach.closed_issues} />
          <Metric label="External repositories" value={reach.external_total} />
        </dl>
        <div className="gh-chart-grid">
          <section className="gh-chart">
            <h4>Stars over time</h4>
            <p className="gh-hint">Current stargazers by date received; stars later removed are not included.</p>
            <svg
              viewBox="0 0 600 160"
              className="gh-sparkline"
              role="img"
              aria-label={`${formatNumber(summary.stars)} stars currently held. Monthly values in the table below.`}
            >
              <path d="M8 8V150H592" fill="none" className="gh-chart-axis" />
              <polyline points={points} fill="none" className="gh-chart-line" />
            </svg>
            <details className="gh-data-table">
              <summary>View monthly star counts</summary>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Month</th>
                    <th scope="col">Stars</th>
                  </tr>
                </thead>
                <tbody>
                  {stars.map(([month, value]) => (
                    <tr key={month}>
                      <th scope="row">{month}</th>
                      <td>{formatNumber(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </section>
          <section className="gh-chart">
            <h4>Recent external contributions</h4>
            {reach.external_recent.length ? (
              <ul className="gh-repositories" role="list">
                {reach.external_recent.map((name) => (
                  <li key={name}>
                    <a href={`https://github.com/${name.split("/").map(encodeURIComponent).join("/")}`}>{name}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No public external repositories recorded.</p>
            )}
          </section>
        </div>
      </section>

      <section className="gh-panel">
        <h3>Code and activity</h3>
        <p className="gh-hint">
          Recent activity: {coding.recentDays} days. Line-change coverage: {coding.coverage}/{coding.repositories}{" "}
          repositories; these line totals cover available repository history.
        </p>
        <dl className="gh-metrics">
          <Metric label="Lines added" value={coding.linesAdded} />
          <Metric label="Lines removed" value={coding.linesRemoved} />
        </dl>
        <div className="gh-chart-grid">
          <BarChart
            title="Recently used languages"
            values={coding.languages}
            note="Estimated commit-weighted language activity"
          />
          <section className="gh-chart">
            <h4>Recently active repositories</h4>
            {coding.activeRepositories.length ? (
              <ul className="gh-repositories" role="list">
                {coding.activeRepositories.map(([name = "", pushed = ""]) => (
                  <li key={name}>
                    <a href={`https://github.com/pypi-ahmad/${encodeURIComponent(name)}`}>{name}</a>
                    <time dateTime={pushed}>{pushed}</time>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No pushes in this period.</p>
            )}
          </section>
          <BarChart
            title={`Commit days · ${coding.timezone}`}
            values={coding.weekdays.map((v, i) => [
              ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][i] ?? "",
              v,
            ])}
          />
          <BarChart
            title={`Commit hours · ${coding.timezone}`}
            values={coding.hours.map((v, i) => [`${String(i).padStart(2, "0")}:00`, v])}
          />
        </div>
        <p className="gh-hint">{coding.method}</p>
      </section>

      <section className="gh-panel">
        <h3>Distribution and repository traffic</h3>
        <p className="gh-hint">
          Releases and asset downloads: lifetime. Views and clones: last {distribution.trafficDays} days.
        </p>
        <dl className="gh-metrics">
          <Metric label="Published releases" value={distribution.releases} />
          <Metric label="Asset downloads" value={distribution.downloads} />
          <Metric label="Repository views" value={distribution.views} />
          <Metric label="Repository clones" value={distribution.clones} />
        </dl>
        <p className="gh-hint">
          Release coverage: {distribution.releaseCoverage}/{distribution.repositories} repositories. Traffic coverage:{" "}
          {distribution.trafficCoverage}/{distribution.repositories} repositories. Partial totals cover only available
          repositories.
        </p>
        <BarChart title="Popular referrers" values={distribution.referrers} />
      </section>
    </div>
  );
}

function Releases({ data, year, params, update }: ViewProps) {
  // Closed by default (the list is long); a link that already points into the list opens it.
  const [open, setOpen] = useState(
    () => params.has("releasePage") || params.has("releaseRepo") || params.get("releaseYear") === "all",
  );
  if (!data.releases) return <Unavailable name="Release timeline" />;
  const repo = params.get("releaseRepo") ?? "";
  const period = params.get("releaseYear") === "all" ? "all" : String(year.year);
  const matches = data.releases.filter(
    (r) => (period === "all" || r.publishedAt.startsWith(period)) && (!repo || r.repository === repo),
  );
  const page = paginate(matches, params.get("releasePage"));
  const repositories = [...new Set(data.releases.map((r) => r.repository))].sort();
  return (
    <section className="gh-section">
      <h2>Release timeline</h2>
      <p role="status">{matches.length === 1 ? "1 published release." : `${matches.length} published releases.`}</p>
      <details className="gh-panel gh-releases" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>Browse releases</summary>
        {open && (
          <>
            <div className="gh-filter-grid">
              <label>
                Release period
                <select
                  value={period}
                  onChange={(e) => update({ releaseYear: e.target.value === "all" ? "all" : null, releasePage: null })}
                >
                  <option value={year.year}>{year.year}</option>
                  <option value="all">All years</option>
                </select>
              </label>
              <label>
                Release repository
                <select value={repo} onChange={(e) => update({ releaseRepo: e.target.value, releasePage: null })}>
                  <option value="">All repositories</option>
                  {repositories.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
            </div>
            {!matches.length && (
              <p>No releases match this period and repository. Choose all years or another repository.</p>
            )}
            <ol className="gh-event-list" role="list">
              {page.items.map((r) => (
                <li className="gh-panel" key={`${r.repository}:${r.id}`}>
                  <p className="gh-hint">
                    <bdi>{r.repository}</bdi> · <time dateTime={r.publishedAt}>{r.publishedAt.slice(0, 10)}</time>
                    {r.prerelease && " · Prerelease"}
                  </p>
                  <h3>
                    <a href={r.url}>
                      <bdi>{r.title}</bdi>
                    </a>
                  </h3>
                  <p>
                    Version <bdi>{r.tag}</bdi>
                  </p>
                  <p className="gh-source-notes" dir="auto">
                    {summariseMarkdown(r.notes) || "No release notes provided. Open the release for details."}
                  </p>
                  <a href={r.url}>
                    Read release notes: {r.repository} {r.tag}
                  </a>
                  {r.assets.length ? (
                    <details>
                      <summary>Download assets ({r.assets.length})</summary>
                      <ul role="list">
                        {r.assets.map((a) => (
                          <li key={a.url}>
                            <a href={a.url}>
                              <bdi>{a.name}</bdi>
                            </a>{" "}
                            · {formatNumber(a.size)} bytes
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <p className="gh-hint">
                      No downloadable assets attached. Source archives are available on the release page.
                    </p>
                  )}
                </li>
              ))}
            </ol>
            <Pager {...page} label="Releases" onPage={(n) => update({ releasePage: n })} />
          </>
        )}
      </details>
    </section>
  );
}

export default function Activity(props: ViewProps) {
  const { data, year, params, update } = props;
  const summary = summariseYear(year);
  const others = data.years.filter((y) => y.year !== year.year);
  const other =
    others.find((y) => String(y.year) === params.get("compare")) ??
    others.filter((y) => y.year < year.year).at(-1) ??
    others[0];
  const cmp = other ? compareYears(year, other, params.get("period") === "full") : null;
  const change = cmp?.comparable ? percentChange(cmp.a.total, cmp.b.total) : null;
  const totalBytes = data.summary.languages.reduce((sum, l) => sum + l.bytes, 0) || 1;
  const scale = cmp ? Math.max(1, ...cmp.a.months, ...cmp.b.months) : 1;
  const created = data.repositories
    ? data.repositories.filter((r) => !r.fork && r.createdAt.startsWith(String(year.year))).length
    : null;
  const released = data.releases
    ? data.releases.filter((r) => r.publishedAt.startsWith(String(year.year))).length
    : null;

  return (
    <div className="gh-stack">
      <YearSelect
        years={data.years}
        value={year.year}
        onChange={(y) => update({ year: y, day: null, releasePage: null })}
      />
      <dl className="gh-metrics">
        <Metric label="Contributions" value={summary.total} />
        <Metric label="Active days" value={summary.active} />
        <Metric
          label="Repositories created"
          value={created}
          note="Public repositories that aren’t forks, including archived repositories"
        />
        <Metric
          label="Published releases"
          value={released}
          note="Public repositories that aren’t forks, including archives and prereleases"
        />
      </dl>
      <p>
        Busiest {summary.busiest.length > 1 ? "months (tied)" : "month"}:{" "}
        <strong>
          {summary.busiest.length
            ? summary.busiest.map((m) => MONTH_NAMES[m]).join(", ")
            : "None — no contributions recorded"}
        </strong>
        .
      </p>
      <p className="gh-hint">
        Recorded coverage: {year.days[0]?.date || "unavailable"} to {year.days.at(-1)?.date || "unavailable"}.{" "}
        {data.discoveryCoverage?.scope || "Repository and release history is unavailable in older snapshots."} Activity
        counts describe participation, not engineering quality.
      </p>

      <section className="gh-panel gh-section">
        <h2>Year-over-year comparison</h2>
        {cmp && other ? (
          <>
            <div className="gh-filter-grid">
              <YearSelect
                years={others}
                value={other.year}
                label="Compare with"
                onChange={(y) => update({ compare: y })}
              />
              <label>
                Comparison period
                <select
                  value={params.get("period") === "full" ? "full" : "matched"}
                  onChange={(e) => update({ period: e.target.value })}
                >
                  <option value="matched">Matched dates</option>
                  <option value="full">Full recorded years</option>
                </select>
              </label>
            </div>
            <p>{cmp.coverage}</p>
            <p>
              {year.year}: <strong>{formatNumber(cmp.a.total)}</strong> contributions on {cmp.a.active} active days.{" "}
              {other.year}: <strong>{formatNumber(cmp.b.total)}</strong> contributions on {cmp.b.active} active days.
            </p>
            <p>
              {change !== null
                ? `${formatNumber(change)}% contribution change.`
                : cmp?.comparable
                  ? `Percentage change is not shown: ${other?.year} has fewer than ${MIN_BASE_FOR_PERCENT} contributions in this period, too few to compare against.`
                  : "Percentage change is not comparable without shared coverage and a nonzero baseline."}
            </p>
            <figure className="gh-comparison">
              <figcaption>
                Monthly contributions — solid bars: {year.year}; striped bars: {other.year}.
              </figcaption>
              <div aria-hidden="true">
                {MONTH_NAMES.map((month, i) => (
                  <div className="gh-compare-row" key={month}>
                    <span>{month}</span>
                    <div>
                      <div className="gh-compare-a" style={{ width: `${((cmp.a.months[i] ?? 0) / scale) * 100}%` }} />
                      <div className="gh-compare-b" style={{ width: `${((cmp.b.months[i] ?? 0) / scale) * 100}%` }} />
                    </div>
                    <span>
                      {cmp.a.covered[i] ? formatNumber(cmp.a.months[i] ?? 0) : "—"} /{" "}
                      {cmp.b.covered[i] ? formatNumber(cmp.b.months[i] ?? 0) : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </figure>
            <details className="gh-data-table">
              <summary>View exact monthly counts</summary>
              <table>
                <caption>Recorded monthly contributions for the chosen comparison period</caption>
                <thead>
                  <tr>
                    <th scope="col">Month</th>
                    <th scope="col">{year.year}</th>
                    <th scope="col">{other.year}</th>
                  </tr>
                </thead>
                <tbody>
                  {MONTH_NAMES.map((month, i) => (
                    <tr key={month}>
                      <th scope="row">{month}</th>
                      <td>{cmp.a.covered[i] ? cmp.a.months[i] : "Not covered"}</td>
                      <td>{cmp.b.covered[i] ? cmp.b.months[i] : "Not covered"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        ) : (
          <p>Another recorded year is needed for a comparison. Explore the contribution history below.</p>
        )}
      </section>

      <section className="gh-panel gh-section gh-history">
        <h2>Contribution history</h2>
        <Calendar
          year={year}
          view={params.get("calendar") === "3d" ? "3d" : "calendar"}
          onViewChange={(calendar) => update({ calendar })}
          selectedDate={params.get("day")}
          onDateChange={(day) => update({ day }, true)}
        />
      </section>

      <details className="gh-panel gh-section">
        <summary>Explore advanced GitHub metrics</summary>
        <h2>Advanced dashboard</h2>
        <Metrics summary={data.summary} />
        <BarChart
          level={3}
          title="Repository language share"
          values={data.summary.languages
            .slice(0, 8)
            .map((l) => [l.name, Math.round((l.bytes / totalBytes) * 1000) / 10])}
          suffix="%"
          note="Top eight languages by bytes; percentages use all language bytes."
        />
        <Advanced data={data} />
        <p className="gh-hint">
          Streaks follow GitHub calendar dates through {data.summary.streak.asOf}; an unfinished current day does not
          break yesterday’s streak.
        </p>
      </details>

      <Releases {...props} />
    </div>
  );
}
