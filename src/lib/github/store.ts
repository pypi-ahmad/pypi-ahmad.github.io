import type { Dashboard } from "./types";
import { isDashboard } from "./validate";

/**
 * Where the data comes from. `snapshot` is a copy published with the site; `latest` is the profile-stats
 * pipeline's most recent output. Both are plain JSON with CORS enabled.
 */
export const SOURCES = {
  profile: "https://github.com/pypi-ahmad",
  snapshot: "/data/github.json",
  latest: "https://raw.githubusercontent.com/pypi-ahmad/pypi-ahmad/main/profile-stats/dashboard.json",
} as const;

export const FETCH_TIMEOUT_MS = 8000;

/** `refreshing`: the bundled snapshot is showing while the latest export is still on its way. */
export type LoadStatus = "idle" | "loading" | "refreshing" | "saved" | "current" | "error";
export interface DashboardState {
  data: Dashboard | null;
  status: LoadStatus;
}

export type Fetcher = (input: string, init: RequestInit) => Promise<Response>;

/** One request: no credentials, aborted after 8 s, body validated before it is trusted. */
async function fetchDashboard(fetcher: Fetcher, url: string): Promise<Dashboard> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetcher(url, { signal: controller.signal, credentials: "omit" });
    if (!response.ok) throw new Error("Unavailable snapshot");
    const body: unknown = await response.json();
    if (!isDashboard(body)) throw new Error("Invalid snapshot");
    return body;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * External store for `useSyncExternalStore`. `load()` shows the bundled snapshot first, then replaces it with the
 * latest export when that one is at least as new; the page shows the error state only when neither loads.
 */
export function createDashboardStore(fetcher: Fetcher = (input, init) => fetch(input, init)) {
  let state: DashboardState = { data: null, status: "idle" };
  let inflight: Promise<void> | null = null;
  const listeners = new Set<() => void>();
  const set = (next: DashboardState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getState: () => state,
    load(force = false): Promise<void> {
      if (inflight) return inflight;
      if (state.status !== "idle" && !force) return Promise.resolve();
      inflight = (async () => {
        set({ ...state, status: "loading" });
        if (!state.data) {
          try {
            set({ data: await fetchDashboard(fetcher, SOURCES.snapshot), status: "refreshing" });
          } catch {
            /* fall through to the latest export */
          }
        }
        try {
          const latest = await fetchDashboard(fetcher, SOURCES.latest);
          if (!state.data || Date.parse(latest.generatedAt) >= Date.parse(state.data.generatedAt))
            set({ data: latest, status: "current" });
          else set({ ...state, status: "saved" });
        } catch {
          set({ ...state, status: state.data ? "saved" : "error" });
        }
      })().finally(() => {
        inflight = null;
      });
      return inflight;
    },
  };
}

export const dashboardStore = createDashboardStore();
