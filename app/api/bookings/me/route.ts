import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { getCustomerSession } from "@/lib/customer-auth";
import { mapBookingRow, type BookingRow } from "@/lib/bookings";
import { handleRouteError, jsonError } from "@/lib/api";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT b.*, p.name AS package_name
       FROM bookings b
       JOIN packages p ON p.id = b.package_id
       WHERE b.customer_id = :customer_id
         AND b.status IN ('deposit_paid', 'confirmed', 'declined')
       ORDER BY b.created_at DESC`,
      { customer_id: session.id }
    );
    return NextResponse.json(rows.map((r) => mapBookingRow(r as BookingRow)));
  } catch (err) {
    return handleRouteError(err, "Could not load bookings");
  }
}
