const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

/** 6675 -> "6,675"; one decimal at most; null -> "Unavailable". */
export const formatNumber = (value: number | null): string => (value === null ? "Unavailable" : number.format(value));

/** 68.3 -> "68.3%", 0.456 -> "0.46%" (two decimals under 1%, otherwise one). */
export const formatPercent = (value: number): string =>
  `${new Intl.NumberFormat("en-US", { maximumFractionDigits: value < 1 ? 2 : 1 }).format(value)}%`;

const DAY = 864e5;
export const MS_PER_DAY = DAY;

export const parseDay = (date: string): Date => new Date(`${date}T00:00:00Z`);
export const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

export const addDays = (date: string, days: number): string => {
  const d = parseDay(date);
  d.setUTCDate(d.getUTCDate() + days);
  return isoDay(d);
};

/** "2026-12-28" -> "Dec 28, 2026" (UTC, so the label never shifts with the visitor's time zone). */
const dateOptions: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", timeZone: "UTC" };
// Built once: the calendars format hundreds of dates, and creating a formatter each time is slow.
const dateWithYear = new Intl.DateTimeFormat("en-US", { ...dateOptions, year: "numeric" });
const dateNoYear = new Intl.DateTimeFormat("en-US", dateOptions);
export const formatDate = (date: string, withYear = true): string =>
  (withYear ? dateWithYear : dateNoYear).format(parseDay(date));

export const formatRange = (from: string | null, to: string | null): string =>
  from && to ? `${formatDate(from)} – ${formatDate(to)}` : "Unavailable";

export const MONTH_NAMES = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(2024, i)).toLocaleString("en", { month: "long", timeZone: "UTC" }),
);

export const pluralContribution = (count: number): string =>
  `${formatNumber(count)} ${count === 1 ? "contribution" : "contributions"}`;
