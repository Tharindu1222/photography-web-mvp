import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import {
  getBookingById,
  getBookingPaidTotal,
  isDateUnavailable,
  money,
} from "@/lib/bookings";
import {
  bookingStatusEmail,
  sendEmail,
  shootCompletedEmail,
} from "@/lib/email";
import {
  handleRouteError,
  jsonError,
  parsePositiveIntId,
} from "@/lib/api";
import { readJsonBody } from "@/lib/schemas";

const patchSchema = z.object({
  action: z.enum(["approve", "decline", "complete"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid id", 400);

    const body = patchSchema.parse(await readJsonBody(request));
    const booking = await getBookingById(id);
    if (!booking) return jsonError("Booking not found", 404);

    if (body.action === "complete") {
      if (booking.status !== "confirmed") {
        return jsonError("Only confirmed bookings can be marked complete", 409, {
          code: "INVALID_STATUS",
        });
      }

      const paidTotal = await getBookingPaidTotal(id);
      const remaining = money(Math.max(0, booking.total_amount - paidTotal));

      const pool = getPool();
      await pool.query(
        `UPDATE bookings SET status = 'completed' WHERE id = :id AND status = 'confirmed'`,
        { id }
      );

      const updated = await getBookingById(id);
      const notifyTo = updated?.contact_email || updated?.customer_email;
      if (updated && notifyTo) {
        const mail = shootCompletedEmail({
          customerName:
            updated.contact_name || updated.customer_name || "there",
          bookingId: id,
          eventDate: updated.event_date,
          packageName: updated.package_name || "your package",
          remainingAmount: remaining,
        });
        mail.to = notifyTo;
        await sendEmail(mail).catch((err) => console.error("email failed", err));
      }

      return NextResponse.json({
        ...updated,
        paid_total: paidTotal,
        remaining_balance: remaining,
        fully_paid: remaining <= 0,
      });
    }

    if (booking.status !== "deposit_paid") {
      return jsonError(
        "Only deposit-paid bookings can be approved or declined",
        409
      );
    }

    const nextStatus = body.action === "approve" ? "confirmed" : "declined";

    if (nextStatus === "confirmed") {
      const clash = await isDateUnavailable(booking.event_date, id);
      if (clash) {
        return jsonError("Date conflicts with another hold or block", 409);
      }
    }

    const pool = getPool();
    await pool.query(
      `UPDATE bookings SET status = :status WHERE id = :id AND status = 'deposit_paid'`,
      { status: nextStatus, id }
    );

    const updated = await getBookingById(id);
    const notifyTo = updated?.contact_email || updated?.customer_email;
    if (updated && notifyTo) {
      const mail = bookingStatusEmail({
        customerName:
          updated.contact_name || updated.customer_name || "there",
        bookingId: id,
        eventDate: updated.event_date,
        status: nextStatus,
      });
      mail.to = notifyTo;
      await sendEmail(mail).catch((err) => console.error("email failed", err));
    }

    return NextResponse.json(updated);
  } catch (err) {
    return handleRouteError(err, "Could not update booking");
  }
}
