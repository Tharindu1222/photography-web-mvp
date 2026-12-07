import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { getCustomerSession } from "@/lib/customer-auth";
import { getSession } from "@/lib/auth";
import { getBookingById } from "@/lib/bookings";
import {
  handleRouteError,
  jsonError,
  parsePositiveIntId,
} from "@/lib/api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid id", 400);

    const customer = await getCustomerSession();
    const admin = await getSession();
    if (!customer && !admin) return jsonError("Unauthorized", 401);

    const booking = await getBookingById(id);
    if (!booking) return jsonError("Booking not found", 404);
    if (customer && booking.customer_id !== customer.id && !admin) {
      return jsonError("Forbidden", 403);
    }

    const pool = getPool();
    const [payments] = await pool.query<RowDataPacket[]>(
      `SELECT id, order_id, amount, currency, status, payhere_payment_id, created_at
       FROM payments WHERE booking_id = :id ORDER BY created_at DESC`,
      { id }
    );

    return NextResponse.json({
      ...booking,
      payments: payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
      })),
    });
  } catch (err) {
    return handleRouteError(err, "Could not load booking");
  }
}

export async function PATCH() {
  // Details are captured during /book only — account view is read-only.
  return jsonError("Booking details cannot be changed after booking", 409);
}
