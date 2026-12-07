import { NextResponse } from "next/server";
import { z } from "zod";
import { getCustomerSession } from "@/lib/customer-auth";
import { getBookingById, getBookingPaidTotal } from "@/lib/bookings";
import {
  completeBalanceForBooking,
  completeDepositForBooking,
} from "@/lib/complete-deposit";
import { getPayHereMode } from "@/lib/payhere";
import { handleRouteError, jsonError } from "@/lib/api";
import { readJsonBody } from "@/lib/schemas";

const schema = z.object({
  booking_id: z.number().int().positive(),
  purpose: z.enum(["deposit", "balance"]).default("deposit"),
});

/**
 * Sandbox/local helper: PayHere notify cannot reach localhost, so when the
 * customer returns from checkout we finalize the payment here.
 * Live mode still relies on /api/payments/payhere/notify.
 */
export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    if (getPayHereMode() !== "sandbox") {
      return jsonError(
        "Return sync is only enabled in PAYHERE_MODE=sandbox",
        403
      );
    }

    const body = schema.parse(await readJsonBody(request));
    const booking = await getBookingById(body.booking_id);
    if (!booking) return jsonError("Booking not found", 404);
    if (booking.customer_id !== session.id) return jsonError("Forbidden", 403);

    if (body.purpose === "balance") {
      const paid = await getBookingPaidTotal(booking.id);
      if (paid + 0.009 >= booking.total_amount) {
        return NextResponse.json({ ok: true, booking, purpose: "balance" });
      }
      const result = await completeBalanceForBooking(body.booking_id);
      if (!result.ok) return jsonError(result.error, 409);
      return NextResponse.json({
        ok: true,
        booking: result.booking,
        purpose: "balance",
      });
    }

    if (booking.status === "deposit_paid" || booking.status === "confirmed") {
      return NextResponse.json({ ok: true, booking, purpose: "deposit" });
    }

    const result = await completeDepositForBooking(body.booking_id);
    if (!result.ok) return jsonError(result.error, 409);
    return NextResponse.json({
      ok: true,
      booking: result.booking,
      purpose: "deposit",
    });
  } catch (err) {
    return handleRouteError(err, "Could not sync payment");
  }
}
