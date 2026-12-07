export type PaymentPurpose = "deposit" | "balance";

export type ReportRange = {
  from: string;
  to: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const REPORT_TIME_ZONE = "Asia/Colombo";
const COLOMBO_YEAR_MONTH = new Intl.DateTimeFormat("en-US", {
  timeZone: REPORT_TIME_ZONE,
  year: "numeric",
  month: "numeric",
});

function formatUtcDate(date: Date): string {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function isCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return formatUtcDate(date) === value;
}

export function classifyPaymentOrder(orderId: string): PaymentPurpose | null {
  if (orderId.startsWith("VKB-")) return "balance";
  if (orderId.startsWith("VK-")) return "deposit";
  return null;
}

export function defaultReportRange(now = new Date()): ReportRange {
  const parts = COLOMBO_YEAR_MONTH.formatToParts(now);
  const year = Number(parts.find(({ type }) => type === "year")?.value);
  const month = Number(parts.find(({ type }) => type === "month")?.value);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return {
    from: `${year}-${String(month).padStart(2, "0")}-01`,
    to: `${year}-${String(month).padStart(2, "0")}-${lastDay}`,
  };
}

export function parseReportRange(
  from: string | null,
  to: string | null,
  now = new Date()
): ReportRange {
  const defaults = defaultReportRange(now);
  const range = {
    from: from || defaults.from,
    to: to || defaults.to,
  };

  if (
    !isCalendarDate(range.from) ||
    !isCalendarDate(range.to) ||
    range.from > range.to
  ) {
    throw new Error("Invalid date range");
  }

  return range;
}

/** Shift a YYYY-MM-DD calendar range back by `years` (default 1). */
export function shiftReportRangeYears(
  range: ReportRange,
  years = 1
): ReportRange {
  return {
    from: shiftCalendarDate(range.from, -years),
    to: shiftCalendarDate(range.to, -years),
  };
}

function shiftCalendarDate(value: string, years: number): string {
  const [y, m, d] = value.split("-").map(Number);
  const targetYear = y + years;
  const lastDay = new Date(Date.UTC(targetYear, m, 0)).getUTCDate();
  const day = Math.min(d, lastDay);
  return `${targetYear}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export type AgingBucketKey = "0_7" | "8_30" | "31_60" | "61_plus";

export const AGING_BUCKETS: { key: AgingBucketKey; label: string }[] = [
  { key: "0_7", label: "0–7 days" },
  { key: "8_30", label: "8–30 days" },
  { key: "31_60", label: "31–60 days" },
  { key: "61_plus", label: "61+ days" },
];

export function agingBucket(daysOutstanding: number): AgingBucketKey {
  if (daysOutstanding <= 7) return "0_7";
  if (daysOutstanding <= 30) return "8_30";
  if (daysOutstanding <= 60) return "31_60";
  return "61_plus";
}

export function emptyAgingBuckets(): Record<
  AgingBucketKey,
  { count: number; amount: number }
> {
  return {
    "0_7": { count: 0, amount: 0 },
    "8_30": { count: 0, amount: 0 },
    "31_60": { count: 0, amount: 0 },
    "61_plus": { count: 0, amount: 0 },
  };
}
