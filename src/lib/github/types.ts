// Shape of the dashboard JSON snapshot (schemaVersion 1) published by the profile-stats pipeline.
export interface Day {
  date: string; // YYYY-MM-DD
  count: number;
  level: number; // 0..4
}
export interface CalendarYear {
  year: number;
  days: Day[];
  total: number;
}
export interface Language {
  name: string;
  bytes: number;
}
export interface Repository {
  name: string;
  fullName: string;
  url: string;
  description: string;
  language: string;
  topics: string[];
  stars: number;
  fork: boolean;
  archived: boolean;
  createdAt: string;
  pushedAt: string | null;
}
export interface ReleaseAsset {
  name: string;
  url: string;
  size: number;
  downloads: number;
}
export interface Release {
  id: number;
  repository: string;
  title: string;
  tag: string;
  url: string;
  publishedAt: string;
  prerelease: boolean;
  notes: string;
  assets: ReleaseAsset[];
}
export interface ExternalPullRequest {
  number: number;
  title: string;
  repository: string;
  url: string;
  mergedAt: string;
  description: string;
}
export type Pair = [string, number];

export interface Dashboard {
  schemaVersion: 1;
  login: string;
  generatedAt: string;
  scope: string;
  summary: {
    stars: number;
    repositories: number;
    contributions: number;
    commits: number;
    pullRequests: number;
    issues: number;
    streak: { current: number; longest: number; asOf: string };
    languages: Language[];
  };
  reach: {
    forks: number;
    watchers: number;
    reviews: number;
    pull_requests: number;
    merged_pull_requests: number;
    open_issues: number;
    closed_issues: number;
    external_total: number;
    external_recent: string[];
    star_series: Pair[];
  };
  coding: {
    recentDays: number;
    timezone: string;
    linesAdded: number | null;
    linesRemoved: number | null;
    coverage: number;
    repositories: number;
    activeRepositories: string[][];
    languages: Pair[];
    weekdays: number[];
    hours: number[];
    method: string;
  };
  distribution: {
    releases: number | null;
    downloads: number | null;
    views: number | null;
    clones: number | null;
    releaseCoverage: number;
    trafficCoverage: number;
    repositories: number;
    referrers: Pair[];
    trafficDays: number;
  };
  years: CalendarYear[];
  // The three below are absent from older snapshots.
  repositories?: Repository[];
  releases?: Release[];
  externalPullRequests?: ExternalPullRequest[];
  discoveryCoverage?: {
    repositories: string;
    releases: string;
    externalPullRequests: string;
    scope: string;
  };
}
