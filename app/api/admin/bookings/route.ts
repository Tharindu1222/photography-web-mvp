import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { mapBookingRow, money, type BookingRow } from "@/lib/bookings";
import { handleRouteError, jsonError } from "@/lib/api";

type AdminBookingRow = BookingRow & {
  paid_total?: number | string;
};

const SELECT_BOOKING = `
  SELECT b.*, p.name AS package_name,
         c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone,
         COALESCE(pay.paid_total, 0) AS paid_total
  FROM bookings b
  JOIN packages p ON p.id = b.package_id
  JOIN customers c ON c.id = b.customer_id
  LEFT JOIN (
    SELECT booking_id, SUM(amount) AS paid_total
    FROM payments
    WHERE status = 'success'
    GROUP BY booking_id
  ) pay ON pay.booking_id = b.id
`;

function mapAdminBooking(row: AdminBookingRow) {
  const mapped = mapBookingRow(row);
  const paidTotal = money(Number(row.paid_total || 0));
  const remaining = money(Math.max(0, mapped.total_amount - paidTotal));
  return {
    ...mapped,
    paid_total: paidTotal,
    remaining_balance: remaining,
  };
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const eventDate = url.searchParams.get("event_date");
    const pool = getPool();

    const allowed = new Set([
      "pending_payment",
      "deposit_paid",
      "confirmed",
      "completed",
      "declined",
      "cancelled",
    ]);

    if (eventDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
        return jsonError("Invalid event_date", 400);
      }
      const [rows] = await pool.query<RowDataPacket[]>(
        `${SELECT_BOOKING}
         WHERE b.event_date = :event_date
           AND b.status IN ('deposit_paid', 'confirmed', 'pending_payment')
         ORDER BY FIELD(b.status, 'confirmed', 'deposit_paid', 'pending_payment'), b.id ASC`,
        { event_date: eventDate }
      );
      return NextResponse.json(
        rows.map((r) => mapAdminBooking(r as AdminBookingRow))
      );
    }

    if (status && allowed.has(status)) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `${SELECT_BOOKING}
         WHERE b.status = :status
         ORDER BY b.created_at DESC`,
        { status }
      );
      return NextResponse.json(
        rows.map((r) => mapAdminBooking(r as AdminBookingRow))
      );
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `${SELECT_BOOKING}
       ORDER BY b.created_at DESC
       LIMIT 200`
    );
    return NextResponse.json(
      rows.map((r) => mapAdminBooking(r as AdminBookingRow))
    );
  } catch (err) {
    return handleRouteError(err, "Could not load bookings");
  }
}
