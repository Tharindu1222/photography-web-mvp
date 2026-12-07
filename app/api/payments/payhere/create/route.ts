import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "crypto";
import type { ResultSetHeader } from "mysql2";
import { getPool } from "@/lib/db";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  getBookingById,
  getBookingPaidTotal,
  remainingBalance,
} from "@/lib/bookings";
import {
  buildCheckoutFields,
  getPayHereCheckoutUrl,
  getPayHereCurrency,
} from "@/lib/payhere";
import { handleRouteError, jsonError } from "@/lib/api";
import { readJsonBody } from "@/lib/schemas";

const schema = z.object({
  booking_id: z.number().int().positive(),
  purpose: z.enum(["deposit", "balance"]).default("deposit"),
});

function appOrigin(request: Request): string {
  const env = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (env) return env.replace(/\/$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = schema.parse(await readJsonBody(request));
    const booking = await getBookingById(body.booking_id);
    if (!booking) return jsonError("Booking not found", 404);
    if (booking.customer_id !== session.id) return jsonError("Forbidden", 403);

    if (!process.env.PAYHERE_MERCHANT_ID || !process.env.PAYHERE_MERCHANT_SECRET) {
      return jsonError(
        "PayHere is not configured. Set PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET.",
        503
      );
    }

    const purpose = body.purpose;
    const paid = await getBookingPaidTotal(booking.id);
    let amount = 0;
    let itemName = "";
    let orderPrefix = "VK";

    if (purpose === "deposit") {
      if (booking.status !== "pending_payment") {
        return jsonError("Booking is not awaiting deposit", 409);
      }
      amount = booking.deposit_amount;
      itemName = `Deposit — ${booking.package_name || "Package"} #${booking.id}`;
      orderPrefix = "VK";
    } else {
      if (
        booking.status !== "deposit_paid" &&
        booking.status !== "confirmed" &&
        booking.status !== "completed"
      ) {
        return jsonError("Booking is not ready for balance payment", 409);
      }
      amount = remainingBalance(
        booking.total_amount,
        booking.deposit_amount,
        booking.status,
        paid
      );
      if (amount <= 0) {
        return jsonError("No remaining balance to pay", 409);
      }
      itemName = `Balance — ${booking.package_name || "Package"} #${booking.id}`;
      orderPrefix = "VKB";
    }

    const origin = appOrigin(request);
    const orderId = `${orderPrefix}-${booking.id}-${randomBytes(4).toString("hex")}`;
    const pool = getPool();

    // Drop stale pending rows for the same purpose so sandbox retries stay clean.
    await pool.query(
      `UPDATE payments SET status = 'cancelled'
       WHERE booking_id = :booking_id
         AND status = 'pending'
         AND order_id LIKE :prefix`,
      {
        booking_id: booking.id,
        prefix: `${orderPrefix}-%`,
      }
    );

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO payments (booking_id, provider, order_id, amount, currency, status)
       VALUES (:booking_id, 'payhere', :order_id, :amount, :currency, 'pending')`,
      {
        booking_id: booking.id,
        order_id: orderId,
        amount,
        currency: getPayHereCurrency(),
      }
    );

    const nameParts = (
      booking.contact_name ||
      booking.customer_name ||
      "Customer"
    )
      .trim()
      .split(/\s+/);
    const firstName = nameParts[0] || "Customer";
    const lastName = nameParts.slice(1).join(" ") || "-";

    const fields = buildCheckoutFields({
      orderId,
      amount,
      itemName,
      firstName,
      lastName,
      email: booking.contact_email || booking.customer_email || session.email,
      phone: booking.contact_phone || booking.customer_phone || "0000000000",
      returnUrl: `${origin}/book/confirmation?bookingId=${booking.id}&purpose=${purpose}`,
      cancelUrl: `${origin}/book/payment-cancelled?bookingId=${booking.id}&purpose=${purpose}`,
      notifyUrl: `${origin}/api/payments/payhere/notify`,
    });

    return NextResponse.json({
      payment_id: result.insertId,
      purpose,
      amount,
      checkout_url: getPayHereCheckoutUrl(),
      fields,
    });
  } catch (err) {
    return handleRouteError(err, "Could not start PayHere checkout");
  }
}
