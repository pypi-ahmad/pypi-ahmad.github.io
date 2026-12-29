import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { GitHubContent } from "../../content/schemas/github";
import { activeTab, normaliseParams, paramsForTab } from "../../lib/github/params";
import { SOURCES, dashboardStore } from "../../lib/github/store";
import Overview from "./Overview";
import TabHead from "./TabHead";
import type { ViewProps } from "./ui";
import { navigate, onLinkClick, useSearch } from "./url";
import "./github.css";

// Everything except the default Overview loads on demand, the way each tab is opened.
const Projects = lazy(() => import("./Projects"));
const Activity = lazy(() => import("./Activity"));
const Impact = lazy(() => import("./Impact"));
const Arcade = lazy(() => import("./Arcade"));
const Animations = lazy(() => import("./Animations"));

const PATH = "/github/";

function useDashboard() {
  const state = useSyncExternalStore(dashboardStore.subscribe, dashboardStore.getState, dashboardStore.getState);
  useEffect(() => {
    void dashboardStore.load();
  }, []);
  return { ...state, retry: () => void dashboardStore.load(true) };
}

export default function GitHubApp({ content }: { content: GitHubContent }) {
  const search = useSearch();
  const { data, status, retry } = useDashboard();
  const params = normaliseParams(search, data);
  const tab = activeTab(params);
  const overview = content.tabs.find((t) => t.id === "overview");

  // The page's CSS shows the heading block of the active tab and compacts the hero by this attribute. The inline script
  // in the page sets it before first paint; this keeps it right when the visitor switches tabs.
  useLayoutEffect(() => {
    document.documentElement.dataset.ghTab = activeTab(new URLSearchParams(location.search));
  }, [search]);

  // Marks a tab change for the CSS fade-in; it is removed again before the next change, so loading and re-renders
  // within a tab never replay it.
  const shownTab = useRef(tab);
  useLayoutEffect(() => {
    if (shownTab.current === tab) return;
    shownTab.current = tab;
    const root = document.documentElement;
    root.dataset.ghSwitch = "";
    const timer = window.setTimeout(() => delete root.dataset.ghSwitch, 700);
    return () => window.clearTimeout(timer);
  }, [tab]);

  const update: ViewProps["update"] = (changes, replace = false) => {
    const next = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    if (!next.has("tab")) next.set("tab", tab);
    navigate(`${location.pathname}?${next}`, replace);
  };

  const year = data && (data.years.find((y) => String(y.year) === params.get("year")) ?? data.years.at(-1));
  const view =
    data && year ? { data, year, params, update, settled: status === "saved" || status === "current" } : null;

  return (
    <div className="wrap gh">
      <nav className="gh-tabs" aria-label="GitHub views">
        {content.tabs.map(({ id, label }) => (
          <a
            key={id}
            href={`${PATH}?${paramsForTab(params, id)}`}
            aria-current={tab === id ? "page" : undefined}
            onClick={onLinkClick}
          >
            {label}
          </a>
        ))}
      </nav>

      {/* Heading and one-sentence answer of every tab but Overview, always in the page; CSS shows the active one. */}
      {content.tabs
        .filter((t) => t.id !== "overview")
        .map((t) => (
          <TabHead key={t.id} tab={t} building={content.building} />
        ))}

      {/* Overview renders its own placeholders while loading; the other tabs show the loading card below. */}
      {tab === "overview" && !data && status !== "error" && (
        <p className="visually-hidden gh-loading" role="status">
          Loading GitHub activity…
        </p>
      )}
      {tab === "overview" && !data && status !== "error" && (
        <div className="gh-status gh-prestatus" aria-hidden="true">
          <p>Loading GitHub activity…</p>
        </div>
      )}
      {tab === "overview" && (data || status !== "error") && overview && <Overview data={data} head={overview} />}

      {tab !== "animations" && !data && (tab !== "overview" || status === "error") && (
        <div className="gh-status" role="status">
          {status === "error" ? (
            <>
              <p>Unable to load GitHub data. Retry loading it or view my GitHub profile.</p>
              <button type="button" onClick={retry}>
                Retry GitHub data
              </button>{" "}
              <a href={SOURCES.profile}>View GitHub profile</a>
            </>
          ) : (
            <p>Loading GitHub activity…</p>
          )}
        </div>
      )}

      {tab === "animations" && (
        <Suspense fallback={<p role="status">Loading animations…</p>}>
          <Animations animations={content.animations} />
        </Suspense>
      )}

      {data && status === "saved" && (
        <p className="gh-hint" role="status">
          Showing saved data from{" "}
          {new Date(data.generatedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })}
          . The latest export could not be reached.
        </p>
      )}

      {view && (
        <Suspense fallback={<p role="status">Loading {tab}…</p>}>
          {tab === "projects" && <Projects {...view} content={content} />}
          {tab === "activity" && <Activity {...view} />}
          {tab === "impact" && <Impact {...view} />}
          {tab === "arcade" && <Arcade {...view} games={content.games} />}
        </Suspense>
      )}
    </div>
  );
}
