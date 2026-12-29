import { formatNumber } from "../../lib/github/format";
import { filterRepositories, paginate } from "../../lib/github/stats";
import { isGithubUrl } from "../../lib/github/validate";
import type { Repository } from "../../lib/github/types";
import type { GitHubContent } from "../../content/schemas/github";
import { Pager, Unavailable, type ViewProps } from "./ui";

function RepositoryCard({ repository, featured }: { repository: Repository; featured: boolean }) {
  return (
    <article className="gh-panel gh-repository-card">
      <div className="gh-badges">
        {featured && <span>Featured</span>}
        {repository.archived && <span>Archived</span>}
        {repository.fork && <span>Fork</span>}
      </div>
      <h3>
        {isGithubUrl(repository.url) ? (
          <a href={repository.url}>
            <bdi>{repository.name}</bdi>
          </a>
        ) : (
          <bdi>{repository.name}</bdi>
        )}
      </h3>
      <p dir="auto">{repository.description || "No description provided. Open the repository for its README."}</p>
      <p className="gh-hint">
        {repository.language || "Language not reported"} · {formatNumber(repository.stars)}{" "}
        {repository.stars === 1 ? "star" : "stars"}
      </p>
      {repository.topics.length > 0 && (
        <details>
          <summary>Topics ({repository.topics.length})</summary>
          <ul className="gh-topic-list" role="list">
            {repository.topics.map((topic) => (
              <li key={topic}>
                <bdi>{topic}</bdi>
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="gh-hint">
        {repository.pushedAt ? (
          <>
            Last push <time dateTime={repository.pushedAt}>{repository.pushedAt.slice(0, 10)}</time>
          </>
        ) : (
          "No push date available"
        )}
      </p>
    </article>
  );
}

function Explorer({ data, params, update, featured }: ViewProps & { featured: readonly string[] }) {
  const repositories = data.repositories;
  if (!repositories) return <Unavailable name="Project explorer" />;
  const matches = filterRepositories(repositories, params, data.generatedAt, featured);
  const page = paginate(matches, params.get("page"), 12);
  // Changing a filter returns to page 1; typing in the search box replaces the history entry instead of adding one.
  const set = (key: string, value: string | null, replace = false) => update({ [key]: value, page: null }, replace);
  const clear = () =>
    update(
      Object.fromEntries(
        ["q", "language", "topic", "activity", "sort", "forks", "archived", "page"].map((k) => [k, null]),
      ),
    );
  const query = params.get("q");
  const languages = [...new Set(repositories.map((r) => r.language).filter(Boolean))].sort();
  const topics = [...new Set(repositories.flatMap((r) => r.topics))].sort();
  const found = matches.length === 1 ? "1 repository found" : `${matches.length} repositories found`;

  return (
    <section className="gh-section">
      <h2>Project explorer</h2>
      <p>Explore public repositories. Featured projects appear in the same order as on the portfolio.</p>
      <div className="gh-panel gh-filter-grid">
        <label>
          Search repositories
          <input
            type="search"
            value={query ?? ""}
            onChange={(e) => set("q", e.target.value, true)}
            placeholder="Name, description, or topic"
          />
        </label>
        <label>
          Primary language
          <select value={params.get("language") ?? ""} onChange={(e) => set("language", e.target.value)}>
            <option value="">All languages</option>
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Topic
          <select value={params.get("topic") ?? ""} onChange={(e) => set("topic", e.target.value)}>
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Last push
          <select value={params.get("activity") ?? ""} onChange={(e) => set("activity", e.target.value)}>
            <option value="">Any time</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </label>
        <label>
          Sort repositories
          <select value={params.get("sort") ?? ""} onChange={(e) => set("sort", e.target.value)}>
            <option value="">Featured first</option>
            <option value="recent">Latest push</option>
            <option value="stars">Most stars</option>
            <option value="name">Name</option>
          </select>
        </label>
        <div className="gh-filter-actions">
          <div className="gh-checks">
            <label>
              <input
                type="checkbox"
                checked={params.get("forks") === "1"}
                onChange={(e) => set("forks", e.target.checked ? "1" : null)}
              />{" "}
              Include forks
            </label>
            <label>
              <input
                type="checkbox"
                checked={params.get("archived") === "1"}
                onChange={(e) => set("archived", e.target.checked ? "1" : null)}
              />{" "}
              Include archived repositories
            </label>
          </div>
          <button type="button" onClick={clear}>
            Clear filters
          </button>
        </div>
      </div>
      <p role="status">{query ? `${found} for “${query}”.` : `${found}.`}</p>
      {!matches.length && (
        <p>
          No repositories match these filters. Clear filters to explore public repositories that aren’t forks or
          archived.
        </p>
      )}
      <div className="gh-repository-grid">
        {page.items.map((r) => (
          <RepositoryCard key={r.fullName} repository={r} featured={featured.includes(r.url)} />
        ))}
      </div>
      <Pager {...page} label="Repositories" onPage={(n) => update({ page: n })} />
      <p className="gh-hint">Recent activity is measured from this snapshot’s date, not the current browser date.</p>
    </section>
  );
}

/** The featured projects above the explorer are page content: they render in the tab heading block (TabHead). */
export default function Projects({
  content,
  ...view
}: ViewProps & { content: Pick<GitHubContent, "featuredRepositories"> }) {
  return <Explorer {...view} featured={content.featuredRepositories} />;
}
