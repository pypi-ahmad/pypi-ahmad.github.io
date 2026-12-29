import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatNumber } from "../../src/lib/github/format";
import { activeTab, normaliseParams, paramsForTab } from "../../src/lib/github/params";
import { MIN_BASE_FOR_PERCENT, languageShares, paginate, percentChange, streaks } from "../../src/lib/github/stats";
import { createDashboardStore, FETCH_TIMEOUT_MS } from "../../src/lib/github/store";
import { isDashboard } from "../../src/lib/github/validate";

// The published snapshot is the realistic fixture: it must always satisfy the validator.
const snapshot: unknown = JSON.parse(readFileSync(new URL("../../public/data/github.json", import.meta.url), "utf8"));
const json = (body: unknown, ok = true) => ({ ok, json: async () => body }) as Response;

afterEach(() => vi.useRealTimers());

describe("view URL contract", () => {
  it("keeps a valid tab and falls back to overview for anything else", () => {
    expect(activeTab(normaliseParams("?tab=activity"))).toBe("activity");
    expect(activeTab(normaliseParams("?tab=bogus"))).toBe("overview");
    expect(activeTab(normaliseParams(""))).toBe("overview");
  });
  it("drops invalid values of known parameters and keeps unrelated ones", () => {
    const params = normaliseParams("?tab=projects&page=abc&utm_source=cv");
    expect(params.has("page")).toBe(false);
    expect(params.get("utm_source")).toBe("cv");
    expect(normaliseParams("?year=1999", snapshot as never).has("year")).toBe(false);
  });
});

describe("switching tabs", () => {
  const to = (search: string, tab: Parameters<typeof paramsForTab>[1]) =>
    paramsForTab(new URLSearchParams(search), tab);
  it("drops page numbers and filters that belong to the tab being left", () => {
    expect(to("?tab=projects&page=2&q=ai", "impact").toString()).toBe("tab=impact");
    expect(to("?tab=impact&impactPage=3", "projects").toString()).toBe("tab=projects");
    expect(to("?tab=activity&releasePage=2&day=2025-03-01", "overview").toString()).toBe("tab=overview");
  });
  it("keeps what both tabs read, and unrelated parameters", () => {
    expect(to("?tab=activity&year=2024&utm_source=cv&day=2024-02-02", "arcade").toString()).toBe(
      "tab=arcade&year=2024&utm_source=cv",
    );
  });
  it("drops the arcade mode, challenge and game when leaving the arcade", () => {
    expect(to("?tab=arcade&mode=daily&challenge=2025-01-01&game=snake", "activity").toString()).toBe("tab=activity");
  });
});

describe("validation", () => {
  it("accepts the published snapshot", () => expect(isDashboard(snapshot)).toBe(true));
  it("rejects malformed data", () => {
    expect(isDashboard(null)).toBe(false);
    expect(isDashboard({ ...(snapshot as object), years: "nope" })).toBe(false);
    expect(isDashboard({ ...(snapshot as object), discoveryCoverage: "partial" })).toBe(false);
  });
});

describe("numbers and lists", () => {
  it("formats with thousands separators and marks missing values", () => {
    expect(formatNumber(6675)).toBe("6,675");
    expect(formatNumber(null)).toBe("Unavailable");
  });
  it("paginates safely", () => {
    const items = Array.from({ length: 25 }, (_, i) => i);
    expect(paginate(items, "2", 10).items).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
    expect(paginate(items, "999", 10).items.length).toBeGreaterThan(0);
    expect(paginate(items, "abc", 10).items[0]).toBe(0);
  });
  it("hides a year-over-year percentage when the earlier year is too small to compare", () => {
    expect(percentChange(5706, 42)).toBeNull(); // a tiny base would print thousands of percent
    expect(percentChange(5, 1)).toBeNull();
    expect(percentChange(5706, MIN_BASE_FOR_PERCENT - 1)).toBeNull();
    expect(percentChange(150, MIN_BASE_FOR_PERCENT)).toBe(50);
    expect(percentChange(50, 200)).toBe(-75);
    expect(percentChange(5, 0)).toBeNull();
  });
  it("turns language bytes into shares that sum to at most 100%", () => {
    const shares = languageShares([
      { name: "A", bytes: 75 },
      { name: "B", bytes: 25 },
    ] as never);
    expect(shares.map((s) => s.percent)).toEqual([75, 25]);
    expect(languageShares([])).toEqual([]);
  });
  it("finds the longest streak, and an empty today does not break yesterday's streak", () => {
    const days = [
      ["2026-01-01", 1],
      ["2026-01-02", 2],
      ["2026-01-03", 1],
      ["2026-01-04", 0],
      ["2026-01-05", 1],
      ["2026-01-06", 3],
      ["2026-01-07", 0],
    ].map(([date, count]) => ({ date, count, level: 1 }));
    const result = streaks([{ year: 2026, total: 8, days }] as never, "2026-01-07");
    expect(result).toMatchObject({ longest: 3, longestStart: "2026-01-01", longestEnd: "2026-01-03", allTime: 8 });
    expect(result).toMatchObject({ currentStart: "2026-01-05", currentEnd: "2026-01-06" });
  });
});

describe("dashboard store", () => {
  it("shows the saved snapshot first, then the newer latest export", async () => {
    const newer = { ...(snapshot as { generatedAt: string }), generatedAt: "2099-01-01T00:00:00Z" };
    const fetcher = vi.fn().mockResolvedValueOnce(json(snapshot)).mockResolvedValueOnce(json(newer));
    const store = createDashboardStore(fetcher);
    await store.load();
    expect(store.getState().status).toBe("current");
    expect(store.getState().data?.generatedAt).toBe("2099-01-01T00:00:00Z");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("reports refreshing while the bundled snapshot shows and the latest export is pending", async () => {
    let release: (r: Response) => void = () => {};
    const latest = new Promise<Response>((resolve) => (release = resolve));
    const fetcher = vi.fn().mockResolvedValueOnce(json(snapshot)).mockReturnValueOnce(latest);
    const store = createDashboardStore(fetcher);
    const loading = store.load();
    await vi.waitFor(() => expect(store.getState().status).toBe("refreshing"));
    expect(store.getState().data).not.toBeNull();
    release(json(snapshot));
    await loading;
    expect(store.getState().status).toBe("current");
  });
  it("keeps the snapshot when the latest export fails", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(json(snapshot)).mockResolvedValueOnce(json({}, false));
    const store = createDashboardStore(fetcher);
    await store.load();
    expect(store.getState().status).toBe("saved");
    expect(store.getState().data).not.toBeNull();
  });
  it("ends in the error state when neither source loads, and retry recovers", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(json({}, false))
      .mockResolvedValueOnce(json({}, false))
      .mockResolvedValueOnce(json(snapshot))
      .mockResolvedValueOnce(json(snapshot));
    const store = createDashboardStore(fetcher);
    await store.load();
    expect(store.getState().status).toBe("error");
    await store.load(true);
    expect(["saved", "current"]).toContain(store.getState().status);
  });
  it("aborts a request that hangs after the timeout", async () => {
    vi.useFakeTimers();
    const hang = (_url: string, init: RequestInit) =>
      new Promise<Response>((_resolve, reject) =>
        init.signal?.addEventListener("abort", () => reject(new Error("aborted"))),
      );
    const store = createDashboardStore(hang);
    const pending = store.load();
    await vi.advanceTimersByTimeAsync(FETCH_TIMEOUT_MS * 2 + 10);
    await pending;
    expect(store.getState().status).toBe("error");
  });
});
