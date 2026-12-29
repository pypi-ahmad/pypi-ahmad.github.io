import type { GitHubContent } from "../../content/schemas/github";

// Dates arrive as ISO strings (2026-09-14); show them the way the rest of the site writes dates.
const reviewed = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

/**
 * The first heading and one-sentence answer of a tab. They come from the page content, not from the dashboard data,
 * so the server sends them and they are on screen before any script runs. The Projects tab also carries its three
 * featured projects here, which are content too.
 */
export default function TabHead({
  tab,
  building,
}: {
  tab: GitHubContent["tabs"][number];
  building: GitHubContent["building"];
}) {
  return (
    <div className="gh-head gh-section" data-tab={tab.id}>
      <h2>{tab.heading}</h2>
      <p>{tab.answer}</p>
      {tab.note && <p className="gh-hint">{tab.note}</p>}
      {tab.id === "projects" && (
        <div className="gh-repository-grid">
          {building.projects.map((p) => (
            <article className="gh-panel" key={p.repository}>
              <h3>
                <a href={`https://github.com/pypi-ahmad/${p.repository}`}>{p.name}</a>
              </h3>
              <p>{p.description}</p>
              <p>
                <a href={p.evidence}>{p.milestone}</a>
              </p>
              <p className="gh-hint">Last reviewed {reviewed(p.reviewedAt)}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
