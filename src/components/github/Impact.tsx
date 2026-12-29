import { paginate, summariseMarkdown } from "../../lib/github/stats";
import { Metric, Pager, Unavailable, type ViewProps } from "./ui";

export default function Impact({ data, params, update }: ViewProps) {
  const pulls = data.externalPullRequests;
  const page = paginate(pulls ?? [], params.get("impactPage"));
  return (
    <section className="gh-section">
      <dl className="gh-metrics">
        <Metric label="External merged pull requests" value={pulls ? pulls.length : null} />
        <Metric label="Public repository stars" value={data.summary.stars} />
        <Metric label="Public repository forks" value={data.reach.forks} />
      </dl>
      {!pulls ? (
        <Unavailable name="External contribution history" />
      ) : pulls.length ? (
        <ol className="gh-event-list" role="list">
          {page.items.map((pr) => (
            <li className="gh-panel" key={pr.url}>
              <p className="gh-hint">
                <bdi>{pr.repository}</bdi> · Merged <time dateTime={pr.mergedAt}>{pr.mergedAt.slice(0, 10)}</time>
              </p>
              <h3>
                <a href={pr.url}>
                  <bdi>{pr.title}</bdi>
                </a>
              </h3>
              <p dir="auto" className="gh-source-notes">
                {summariseMarkdown(pr.description) || "Open the pull request to read the change and review discussion."}
              </p>
              <a href={pr.url}>
                Read pull request {pr.repository}#{pr.number}
              </a>
            </li>
          ))}
        </ol>
      ) : (
        <div className="gh-panel">
          <h3>No merged pull requests to other public repositories</h3>
          <p>This snapshot has no matching contributions. Check GitHub for the latest merged pull requests.</p>
          <a href="https://github.com/search?q=is%3Apr+is%3Amerged+is%3Apublic+author%3Apypi-ahmad+-user%3Apypi-ahmad&type=pullrequests">
            View external merged pull requests on GitHub
          </a>
        </div>
      )}
      <Pager {...page} label="Contributions" onPage={(n) => update({ impactPage: n })} />
    </section>
  );
}
