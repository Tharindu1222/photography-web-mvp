"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { defaultReportRange } from "@/lib/admin-reports";

type ReportData = {
  from: string;
  to: string;
  bookingsByStatus: Record<string, number>;
  revenue: {
    deposit: number;
    balance: number;
    total: number;
  };
  packages: {
    packageId: number;
    name: string;
    bookings: number;
  }[];
  monthlyTrend: { month: string; bookings: number; revenue: number }[];
  yoy: {
    priorRange: { from: string; to: string };
    bookings: { current: number; prior: number; delta: number; pct: number };
    revenue: { current: number; prior: number; delta: number; pct: number };
  };
  paymentIssues: {
    failed: { count: number; amount: number };
    cancelled: { count: number; amount: number };
    note: string;
  };
  unpaidAging: {
    totalAmount: number;
    totalCount: number;
    buckets: { key: string; label: string; count: number; amount: number }[];
  };
};

const INITIAL_RANGE = defaultReportRange();

const STATUS_PLAIN: Record<string, string> = {
  pending_payment: "Waiting for first payment",
  deposit_paid: "Deposit paid — needs your OK",
  confirmed: "Confirmed shoot",
  completed: "Shoot completed",
  declined: "Declined",
  cancelled: "Cancelled",
};

function money(value: number) {
  return `Rs. ${value.toLocaleString("en-LK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

function niceDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-LK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function niceMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  return new Date(y, m - 1, 1).toLocaleDateString("en-LK", {
    month: "short",
    year: "numeric",
  });
}

function compareWords(delta: number, unit: string) {
  if (delta === 0) return `Same as last year`;
  if (delta > 0) return `${delta} more ${unit} than last year`;
  return `${Math.abs(delta)} fewer ${unit} than last year`;
}

function Section({
  step,
  title,
  help,
  children,
}: {
  step: number;
  title: string;
  help: string;
  children: ReactNode;
}) {
  return (
    <section className="scroll-mt-8 border border-white/10 bg-[#141414]/80">
      <div className="border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5A93C]/50 text-xs text-[#E5A93C]">
            {step}
          </span>
          <div>
            <h2 className="font-display text-xl font-light text-white">
              {title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#8E8E93]">{help}</p>
          </div>
        </div>
      </div>
      <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
    </section>
  );
}

function BigStat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="border border-white/10 bg-black/30 p-4 sm:p-5">
      <p className="text-sm text-[#8E8E93]">{label}</p>
      <p className="mt-2 font-display text-2xl text-[#E5A93C] sm:text-3xl">
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs text-[#8E8E93]">{hint}</p> : null}
    </div>
  );
}

function SimpleBars({
  rows,
  emptyText,
}: {
  rows: { label: string; value: number; display: string }[];
  emptyText: string;
}) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (rows.every((r) => r.value === 0)) {
    return <p className="text-sm text-[#8E8E93]">{emptyText}</p>;
  }
  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <span className="text-sm text-[#E8E8EA]">{row.label}</span>
            <span className="shrink-0 text-sm tabular-nums text-[#E5A93C]">
              {row.display}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded bg-white/10">
            <div
              className="h-full rounded bg-[#E5A93C]"
              style={{
                width: `${Math.max((row.value / max) * 100, row.value > 0 ? 4 : 0)}%`,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function csvEscape(value: string | number) {
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export default function ReportsManager() {
  const [from, setFrom] = useState(INITIAL_RANGE.from);
  const [to, setTo] = useState(INITIAL_RANGE.to);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (nextFrom: string, nextTo: string) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ from: nextFrom, to: nextTo });
      const response = await fetch(`/api/admin/reports?${params}`);
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "Could not load reports");
      }
      setReport(data as ReportData);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load reports"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(
      () => void load(INITIAL_RANGE.from, INITIAL_RANGE.to),
      0
    );
    return () => window.clearTimeout(timer);
  }, [load]);

  const bookingTotal = useMemo(
    () =>
      Object.values(report?.bookingsByStatus || {}).reduce(
        (sum, count) => sum + count,
        0
      ),
    [report]
  );

  const paymentProblemCount = report
    ? report.paymentIssues.failed.count + report.paymentIssues.cancelled.count
    : 0;

  function downloadCsv() {
    if (!report) return;
    const lines: string[] = [
      "Section,Label,Value",
      `Range,From,${csvEscape(report.from)}`,
      `Range,To,${csvEscape(report.to)}`,
      `Money,Total received,${report.revenue.total}`,
      `Money,Deposits,${report.revenue.deposit}`,
      `Money,Final balances,${report.revenue.balance}`,
      `Bookings,Total,${bookingTotal}`,
    ];
    for (const [status, count] of Object.entries(report.bookingsByStatus)) {
      lines.push(
        `Booking status,${csvEscape(STATUS_PLAIN[status] || status)},${count}`
      );
    }
    for (const pkg of report.packages) {
      lines.push(`Package,${csvEscape(pkg.name)},${pkg.bookings}`);
    }
    for (const point of report.monthlyTrend) {
      lines.push(`Month bookings,${csvEscape(point.month)},${point.bookings}`);
      lines.push(`Month money,${csvEscape(point.month)},${point.revenue}`);
    }
    lines.push(
      `Vs last year,Bookings now/then,${report.yoy.bookings.current}/${report.yoy.bookings.prior}`
    );
    lines.push(
      `Vs last year,Money now/then,${report.yoy.revenue.current}/${report.yoy.revenue.prior}`
    );
    lines.push(
      `Payment problems,Failed count,${report.paymentIssues.failed.count}`
    );
    lines.push(
      `Payment problems,Failed amount,${report.paymentIssues.failed.amount}`
    );
    lines.push(
      `Payment problems,Cancelled count,${report.paymentIssues.cancelled.count}`
    );
    lines.push(
      `Payment problems,Cancelled amount,${report.paymentIssues.cancelled.amount}`
    );
    for (const bucket of report.unpaidAging.buckets) {
      lines.push(
        `Still owed,${csvEscape(bucket.label)} count,${bucket.count}`
      );
      lines.push(
        `Still owed,${csvEscape(bucket.label)} amount,${bucket.amount}`
      );
    }
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `velvet-reports-${report.from}-to-${report.to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPdf() {
    if (!printRef.current) return;
    const win = window.open(
      "",
      "_blank",
      "noopener,noreferrer,width=900,height=700"
    );
    if (!win) {
      setError("Pop-up blocked. Allow pop-ups to print or save PDF.");
      return;
    }
    win.document.write(`<!doctype html><html><head><title>Velvet Reports</title>
      <style>
        body { font-family: Arial, sans-serif; color: #111; padding: 24px; line-height: 1.45; }
        h1 { font-size: 22px; margin: 0 0 6px; }
        h2 { font-size: 16px; margin: 22px 0 6px; }
        p { margin: 0 0 8px; color: #444; font-size: 13px; }
        .big { font-size: 20px; color: #000; font-weight: 600; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; font-size: 12px; }
        th { background: #f3f3f3; }
      </style></head><body>`);
    win.document.write(printRef.current.innerHTML);
    win.document.write("</body></html>");
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-3">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
          Step-by-step
        </p>
        <h1 className="font-display text-3xl font-light text-white sm:text-4xl">
          Business numbers
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#8E8E93] sm:text-base">
          This page answers four simple questions: how much money came in, how
          many bookings you got, what still needs paying, and whether things are
          better than last year.
        </p>
      </header>

      <div className="border border-[#E5A93C]/25 bg-[#E5A93C]/5 px-5 py-4 text-sm leading-relaxed text-[#E8E8EA]">
        <p className="font-medium text-[#E5A93C]">How to use</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[#C8C8CC]">
          <li>Pick a start date and end date.</li>
          <li>Press <span className="text-white">Show numbers</span>.</li>
          <li>Read the numbered sections from top to bottom.</li>
        </ol>
      </div>

      <form
        className="grid gap-4 border border-white/10 bg-white/[0.02] p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          void load(from, to);
        }}
      >
        <label className="block">
          <span className="mb-2 block text-sm text-[#8E8E93]">From date</span>
          <input
            type="date"
            value={from}
            max={to}
            onChange={(event) => setFrom(event.target.value)}
            required
            className="w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-[#8E8E93]">To date</span>
          <input
            type="date"
            value={to}
            min={from}
            onChange={(event) => setTo(event.target.value)}
            required
            className="w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#E5A93C] px-6 py-3 text-sm font-medium text-black transition hover:bg-[#f0c06a] disabled:cursor-wait disabled:opacity-50"
        >
          {loading ? "Loading…" : "Show numbers"}
        </button>
      </form>

      {report && !loading && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadCsv}
            className="border border-white/15 px-4 py-2 text-sm text-white/85 transition hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            Download spreadsheet
          </button>
          <button
            type="button"
            onClick={exportPdf}
            className="border border-white/15 px-4 py-2 text-sm text-white/85 transition hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            Print / save PDF
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
        >
          Something went wrong: {error}
        </p>
      )}

      {loading && !report && (
        <p className="text-sm text-[#8E8E93]">Loading your numbers…</p>
      )}

      {report && (
        <div ref={printRef} className="space-y-6">
          <p className="text-sm text-[#8E8E93]">
            Showing{" "}
            <span className="text-white">
              {niceDate(report.from)} → {niceDate(report.to)}
            </span>
          </p>

          <Section
            step={1}
            title="Money that came in"
            help="Only successful PayHere payments. This is cash that actually arrived."
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <BigStat
                label="Total money received"
                value={money(report.revenue.total)}
                hint="Deposits + final balances"
              />
              <BigStat
                label="First payments (deposits)"
                value={money(report.revenue.deposit)}
                hint="Usually the booking advance"
              />
              <BigStat
                label="Final payments (balances)"
                value={money(report.revenue.balance)}
                hint="Rest of the package price"
              />
            </div>
            {report.revenue.total === 0 ? (
              <p className="mt-4 text-sm text-[#8E8E93]">
                No successful payments in this date range yet.
              </p>
            ) : null}
          </Section>

          <Section
            step={2}
            title="How many bookings"
            help="Every new booking created in this date range, grouped by where it stands now."
          >
            <p className="mb-4 text-lg text-white">
              Total bookings:{" "}
              <span className="text-[#E5A93C]">{bookingTotal}</span>
            </p>
            <SimpleBars
              emptyText="No bookings in this date range yet."
              rows={Object.entries(report.bookingsByStatus).map(
                ([status, count]) => ({
                  label: STATUS_PLAIN[status] || status,
                  value: count,
                  display: String(count),
                })
              )}
            />
          </Section>

          <Section
            step={3}
            title="Compared with last year"
            help={`Same days one year earlier (${niceDate(report.yoy.priorRange.from)} → ${niceDate(report.yoy.priorRange.to)}).`}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <BigStat
                label="Bookings"
                value={String(report.yoy.bookings.current)}
                hint={compareWords(report.yoy.bookings.delta, "bookings")}
              />
              <BigStat
                label="Money received"
                value={money(report.yoy.revenue.current)}
                hint={
                  report.yoy.revenue.delta === 0
                    ? "Same money as last year"
                    : report.yoy.revenue.delta > 0
                      ? `${money(report.yoy.revenue.delta)} more than last year`
                      : `${money(Math.abs(report.yoy.revenue.delta))} less than last year`
                }
              />
            </div>
          </Section>

          <Section
            step={4}
            title="Month by month"
            help="Gold bar = bookings. Longer bar means a busier month."
          >
            <SimpleBars
              emptyText="No month data in this range."
              rows={report.monthlyTrend.map((point) => ({
                label: `${niceMonth(point.month)} · ${money(point.revenue)} in`,
                value: point.bookings,
                display: `${point.bookings} bookings`,
              }))}
            />
          </Section>

          <Section
            step={5}
            title="Which packages people pick"
            help="More bookings on a package means that offer is more popular."
          >
            <SimpleBars
              emptyText="No package bookings in this range."
              rows={report.packages
                .filter((pkg) => pkg.bookings > 0)
                .map((pkg) => ({
                  label: pkg.name,
                  value: pkg.bookings,
                  display: `${pkg.bookings} bookings`,
                }))}
            />
            {report.packages.every((pkg) => pkg.bookings === 0) ? null : (
              <p className="mt-4 text-xs text-[#8E8E93]">
                Packages with zero bookings are hidden to keep this simple.
              </p>
            )}
          </Section>

          <Section
            step={6}
            title="Money still owed to you"
            help="Bookings that are not fully paid yet. Older buckets need follow-up first."
          >
            <p className="mb-4 text-lg text-white">
              Still unpaid:{" "}
              <span className="text-[#E5A93C]">
                {money(report.unpaidAging.totalAmount)}
              </span>{" "}
              <span className="text-sm text-[#8E8E93]">
                across {report.unpaidAging.totalCount} booking
                {report.unpaidAging.totalCount === 1 ? "" : "s"}
              </span>
            </p>
            <SimpleBars
              emptyText="Great — nobody currently owes a remaining balance."
              rows={report.unpaidAging.buckets.map((bucket) => ({
                label: bucket.label.replace("days", "days old"),
                value: bucket.amount,
                display: `${bucket.count} · ${money(bucket.amount)}`,
              }))}
            />
          </Section>

          <Section
            step={7}
            title="Payments that did not work"
            help="These are failed or cancelled PayHere attempts — not completed refunds. Real refunds are not tracked in the app yet."
          >
            {paymentProblemCount === 0 ? (
              <p className="text-sm text-[#8E8E93]">
                No failed or cancelled payments in this date range.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <BigStat
                  label="Failed attempts"
                  value={`${report.paymentIssues.failed.count}`}
                  hint={money(report.paymentIssues.failed.amount)}
                />
                <BigStat
                  label="Cancelled attempts"
                  value={`${report.paymentIssues.cancelled.count}`}
                  hint={money(report.paymentIssues.cancelled.amount)}
                />
              </div>
            )}
          </Section>
        </div>
      )}
    </div>
  );
}
