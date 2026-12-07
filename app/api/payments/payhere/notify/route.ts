import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import {
  isPayHereSuccessStatus,
  verifyNotifySignature,
} from "@/lib/payhere";
import {
  completeBalanceForBooking,
  completeDepositForBooking,
} from "@/lib/complete-deposit";

async function parseBody(request: Request): Promise<Record<string, string>> {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = (await request.json()) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(json)) {
      out[k] = v == null ? "" : String(v);
    }
    return out;
  }
  const form = await request.formData();
  const out: Record<string, string> = {};
  form.forEach((value, key) => {
    out[key] = String(value);
  });
  return out;
}

export async function POST(request: Request) {
  try {
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
    const merchantIdEnv = process.env.PAYHERE_MERCHANT_ID;
    if (!merchantSecret || !merchantIdEnv) {
      return new NextResponse("PayHere not configured", { status: 503 });
    }

    const body = await parseBody(request);
    const merchant_id = body.merchant_id || "";
    const order_id = body.order_id || "";
    const payhere_amount = body.payhere_amount || body.amount || "";
    const payhere_currency = body.payhere_currency || body.currency || "";
    const status_code = body.status_code || "";
    const md5sig = body.md5sig || "";
    const payment_id = body.payment_id || "";

    const valid = verifyNotifySignature({
      merchantId: merchant_id,
      orderId: order_id,
      amount: payhere_amount,
      currency: payhere_currency,
      statusCode: status_code,
      md5sig,
      merchantSecret,
    });

    if (!valid || merchant_id !== merchantIdEnv) {
      console.error("PayHere notify signature invalid", { order_id });
      return new NextResponse("Invalid signature", { status: 400 });
    }

    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, booking_id, status, order_id FROM payments WHERE order_id = :order_id LIMIT 1`,
      { order_id }
    );
    const payment = rows[0] as
      | { id: number; booking_id: number; status: string; order_id: string }
      | undefined;
    if (!payment) {
      return new NextResponse("Order not found", { status: 404 });
    }

    if (payment.status === "success") {
      return new NextResponse("OK", { status: 200 });
    }

    const success = isPayHereSuccessStatus(status_code);

    if (!success) {
      await pool.query(
        `UPDATE payments
         SET status = 'failed',
             payhere_payment_id = :payhere_payment_id,
             raw_notify_json = CAST(:raw AS JSON)
         WHERE id = :id`,
        {
          payhere_payment_id: payment_id || null,
          raw: JSON.stringify(body),
          id: payment.id,
        }
      );
      return new NextResponse("OK", { status: 200 });
    }

    const isBalance = payment.order_id.startsWith("VKB-");
    const result = isBalance
      ? await completeBalanceForBooking(payment.booking_id, {
          paymentId: payment.id,
        })
      : await completeDepositForBooking(payment.booking_id, {
          paymentId: payment.id,
        });

    await pool.query(
      `UPDATE payments
       SET payhere_payment_id = :payhere_payment_id,
           raw_notify_json = CAST(:raw AS JSON),
           status = :status
       WHERE id = :id`,
      {
        payhere_payment_id: payment_id || null,
        raw: JSON.stringify(body),
        status: result.ok ? "success" : "failed",
        id: payment.id,
      }
    );

    return new NextResponse("OK", { status: 200 });
  } catch (err) {
    console.error("PayHere notify error", err);
    return new NextResponse("Error", { status: 500 });
  }
}
