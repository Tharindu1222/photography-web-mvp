import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { handleRouteError, jsonError } from "@/lib/api";
import { money } from "@/lib/money";
import {
  agingBucket,
  emptyAgingBuckets,
  parseReportRange,
  shiftReportRangeYears,
  type AgingBucketKey,
  type ReportRange,
} from "@/lib/admin-reports";

type StatusCountRow = RowDataPacket & {
  status: string;
  bookings: number | string;
};

type RevenueRow = RowDataPacket & {
  deposit: number | string | null;
  balance: number | string | null;
  total: number | string | null;
};

type PackageCountRow = RowDataPacket & {
  packageId: number;
  name: string;
  bookings: number | string;
};

type MonthAggRow = RowDataPacket & {
  monthKey: string;
  value: number | string | null;
};

type FailedPayRow = RowDataPacket & {
  status: string;
  payments: number | string;
  amount: number | string | null;
};

type UnpaidRow = RowDataPacket & {
  id: number;
  status: string;
  total_amount: number | string;
  deposit_amount: number | string;
  created_at: string | Date;
  paid: number | string | null;
};

const BOOKING_STATUSES = [
  "pending_payment",
  "deposit_paid",
  "confirmed",
  "completed",
  "declined",
  "cancelled",
];

async function rangeMetrics(range: ReportRange) {
  const pool = getPool();
  const params = range;
  const [statusResult, revenueResult, packageResult] = await Promise.all([
    pool.query<StatusCountRow[]>(
      `SELECT status, COUNT(*) AS bookings
       FROM bookings
       WHERE created_at >= :from
         AND created_at < DATE_ADD(:to, INTERVAL 1 DAY)
       GROUP BY status`,
      params
    ),
    pool.query<RevenueRow[]>(
      `SELECT
         COALESCE(SUM(CASE WHEN order_id LIKE 'VK-%' THEN amount ELSE 0 END), 0) AS deposit,
         COALESCE(SUM(CASE WHEN order_id LIKE 'VKB-%' THEN amount ELSE 0 END), 0) AS balance,
         COALESCE(SUM(amount), 0) AS total
       FROM payments
       WHERE status = 'success'
         AND created_at >= :from
         AND created_at < DATE_ADD(:to, INTERVAL 1 DAY)`,
      params
    ),
    pool.query<PackageCountRow[]>(
      `SELECT p.id AS packageId, p.name, COUNT(b.id) AS bookings
       FROM packages p
       LEFT JOIN bookings b
         ON b.package_id = p.id
        AND b.created_at >= :from
        AND b.created_at < DATE_ADD(:to, INTERVAL 1 DAY)
       GROUP BY p.id, p.name
       ORDER BY bookings DESC, p.name ASC`,
      params
    ),
  ]);

  const bookingsByStatus: Record<string, number> = Object.fromEntries(
    BOOKING_STATUSES.map((status) => [status, 0])
  );
  for (const row of statusResult[0]) {
    bookingsByStatus[row.status] = Number(row.bookings);
  }

  const revenueRow = revenueResult[0][0];
  return {
    bookingsByStatus,
    bookingCount: Object.values(bookingsByStatus).reduce((s, n) => s + n, 0),
    revenue: {
      deposit: Number(revenueRow?.deposit || 0),
      balance: Number(revenueRow?.balance || 0),
      total: Number(revenueRow?.total || 0),
    },
    packages: packageResult[0].map((row) => ({
      packageId: Number(row.packageId),
      name: row.name,
      bookings: Number(row.bookings),
    })),
  };
}

function unpaidRemaining(
  status: string,
  totalAmount: number,
  depositAmount: number,
  paid: number
): number {
  if (status === "pending_payment") {
    return money(Math.max(0, totalAmount - paid));
  }
  if (status === "deposit_paid" || status === "confirmed") {
    return money(Math.max(0, totalAmount - Math.max(paid, depositAmount)));
  }
  return 0;
}

function daysBetween(fromIso: string | Date, to = new Date()): number {
  const start = new Date(fromIso);
  const ms = to.getTime() - start.getTime();
  return Math.max(0, Math.floor(ms / (24 * 60 * 60 * 1000)));
}

function monthsInRange(range: ReportRange): string[] {
  const [fy, fm] = range.from.split("-").map(Number);
  const [ty, tm] = range.to.split("-").map(Number);
  const keys: string[] = [];
  let y = fy;
  let m = fm;
  while (y < ty || (y === ty && m <= tm)) {
    keys.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return keys;
}

function agingBucketsResponse(
  aging: Record<AgingBucketKey, { count: number; amount: number }>
) {
  return (
    [
      ["0_7", "0–7 days"],
      ["8_30", "8–30 days"],
      ["31_60", "31–60 days"],
      ["61_plus", "61+ days"],
    ] as const
  ).map(([key, label]) => ({
    key,
    label,
    count: aging[key].count,
    amount: aging[key].amount,
  }));
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  const url = new URL(request.url);
  let range: ReportRange;
  try {
    range = parseReportRange(
      url.searchParams.get("from"),
      url.searchParams.get("to")
    );
  } catch {
    return jsonError("Invalid date range", 400, {
      code: "INVALID_DATE_RANGE",
    });
  }

  try {
    const pool = getPool();
    const priorRange = shiftReportRangeYears(range, 1);

    const [
      current,
      prior,
      bookingMonthRows,
      revenueMonthRows,
      failedRows,
      unpaidRows,
    ] = await Promise.all([
      rangeMetrics(range),
      rangeMetrics(priorRange),
      pool.query<MonthAggRow[]>(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS monthKey, COUNT(*) AS value
         FROM bookings
         WHERE created_at >= :from
           AND created_at < DATE_ADD(:to, INTERVAL 1 DAY)
         GROUP BY monthKey`,
        range
      ),
      pool.query<MonthAggRow[]>(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS monthKey, COALESCE(SUM(amount), 0) AS value
         FROM payments
         WHERE status = 'success'
           AND created_at >= :from
           AND created_at < DATE_ADD(:to, INTERVAL 1 DAY)
         GROUP BY monthKey`,
        range
      ),
      pool.query<FailedPayRow[]>(
        `SELECT status, COUNT(*) AS payments, COALESCE(SUM(amount), 0) AS amount
         FROM payments
         WHERE status IN ('failed', 'cancelled')
           AND created_at >= :from
           AND created_at < DATE_ADD(:to, INTERVAL 1 DAY)
         GROUP BY status`,
        range
      ),
      pool.query<UnpaidRow[]>(
        `SELECT b.id, b.status, b.total_amount, b.deposit_amount, b.created_at,
                COALESCE(SUM(CASE WHEN pay.status = 'success' THEN pay.amount ELSE 0 END), 0) AS paid
         FROM bookings b
         LEFT JOIN payments pay ON pay.booking_id = b.id
         WHERE b.status IN ('pending_payment', 'deposit_paid', 'confirmed')
         GROUP BY b.id, b.status, b.total_amount, b.deposit_amount, b.created_at`
      ),
    ]);

    const bookingByMonth = new Map(
      bookingMonthRows[0].map((row) => [row.monthKey, Number(row.value || 0)])
    );
    const revenueByMonth = new Map(
      revenueMonthRows[0].map((row) => [row.monthKey, Number(row.value || 0)])
    );
    const monthlyTrend = monthsInRange(range).map((month) => ({
      month,
      bookings: bookingByMonth.get(month) || 0,
      revenue: revenueByMonth.get(month) || 0,
    }));

    const paymentIssues = {
      failed: { count: 0, amount: 0 },
      cancelled: { count: 0, amount: 0 },
      note: "PayHere refunds are not stored separately; failed/cancelled payment attempts are shown here.",
    };
    for (const row of failedRows[0]) {
      if (row.status === "failed" || row.status === "cancelled") {
        paymentIssues[row.status] = {
          count: Number(row.payments),
          amount: Number(row.amount || 0),
        };
      }
    }

    const aging = emptyAgingBuckets();
    let unpaidTotal = 0;
    let unpaidCount = 0;
    for (const row of unpaidRows[0]) {
      const total = Number(row.total_amount);
      const deposit = Number(row.deposit_amount);
      const paid = Number(row.paid || 0);
      const due = unpaidRemaining(row.status, total, deposit, paid);
      if (due <= 0) continue;
      const bucket = agingBucket(daysBetween(row.created_at));
      aging[bucket].count += 1;
      aging[bucket].amount = money(aging[bucket].amount + due);
      unpaidTotal = money(unpaidTotal + due);
      unpaidCount += 1;
    }

    const yoy = {
      priorRange,
      bookings: {
        current: current.bookingCount,
        prior: prior.bookingCount,
        delta: current.bookingCount - prior.bookingCount,
        pct:
          prior.bookingCount === 0
            ? current.bookingCount === 0
              ? 0
              : 100
            : money(
                ((current.bookingCount - prior.bookingCount) /
                  prior.bookingCount) *
                  100
              ),
      },
      revenue: {
        current: current.revenue.total,
        prior: prior.revenue.total,
        delta: money(current.revenue.total - prior.revenue.total),
        pct:
          prior.revenue.total === 0
            ? current.revenue.total === 0
              ? 0
              : 100
            : money(
                ((current.revenue.total - prior.revenue.total) /
                  prior.revenue.total) *
                  100
              ),
      },
    };

    return NextResponse.json({
      ...range,
      bookingsByStatus: current.bookingsByStatus,
      revenue: current.revenue,
      packages: current.packages,
      monthlyTrend,
      yoy,
      paymentIssues,
      unpaidAging: {
        totalAmount: unpaidTotal,
        totalCount: unpaidCount,
        buckets: agingBucketsResponse(aging),
      },
    });
  } catch (error) {
    return handleRouteError(error, "Could not load reports");
  }
}
