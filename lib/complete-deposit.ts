import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import {
  getBookingById,
  isDateUnavailable,
  type BookingRow,
} from "@/lib/bookings";
import {
  bookingBalancePaidEmail,
  bookingDepositReceivedEmail,
  sendEmail,
} from "@/lib/email";

/**
 * Marks a pending booking as deposit_paid after a successful PayHere outcome.
 * Used by notify webhook and sandbox return sync.
 */
export async function completeDepositForBooking(
  bookingId: number,
  opts?: { paymentId?: number }
): Promise<{ ok: true; booking: BookingRow } | { ok: false; error: string }> {
  const booking = await getBookingById(bookingId);
  if (!booking) return { ok: false, error: "Booking not found" };
  if (booking.status === "deposit_paid" || booking.status === "confirmed") {
    return { ok: true, booking };
  }
  if (booking.status !== "pending_payment") {
    return { ok: false, error: "Booking is not awaiting payment" };
  }

  const clash = await isDateUnavailable(booking.event_date, booking.id);
  if (clash) {
    return { ok: false, error: "That date was just taken by another paid booking" };
  }

  const pool = getPool();

  if (opts?.paymentId) {
    await pool.query(
      `UPDATE payments SET status = 'success' WHERE id = :id AND booking_id = :booking_id`,
      { id: opts.paymentId, booking_id: bookingId }
    );
  } else {
    const [payRows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM payments
       WHERE booking_id = :booking_id AND status = 'pending'
       ORDER BY id DESC LIMIT 1`,
      { booking_id: bookingId }
    );
    const pay = payRows[0] as { id: number } | undefined;
    if (pay) {
      await pool.query(
        `UPDATE payments SET status = 'success' WHERE id = :id`,
        { id: pay.id }
      );
    }
  }

  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE bookings
     SET status = 'deposit_paid'
     WHERE id = :id AND status = 'pending_payment'`,
    { id: bookingId }
  );
  if (!result.affectedRows) {
    const again = await getBookingById(bookingId);
    if (again && (again.status === "deposit_paid" || again.status === "confirmed")) {
      return { ok: true, booking: again };
    }
    return { ok: false, error: "Could not update booking" };
  }

  await pool.query(
    `UPDATE bookings
     SET status = 'cancelled'
     WHERE event_date = :d
       AND status = 'pending_payment'
       AND id <> :id`,
    { d: booking.event_date, id: bookingId }
  );

  const updated = await getBookingById(bookingId);
  if (!updated) return { ok: false, error: "Booking missing after update" };

  const to = updated.contact_email || updated.customer_email || "";
  if (to) {
    const mail = bookingDepositReceivedEmail({
      customerName: updated.contact_name || updated.customer_name || "there",
      bookingId: updated.id,
      eventDate: updated.event_date,
      depositAmount: updated.deposit_amount,
      totalAmount: updated.total_amount,
    });
    mail.to = to;
    await sendEmail(mail).catch((err) => console.error("email failed", err));
  }

  return { ok: true, booking: updated };
}

/**
 * Marks a pending balance (remaining) payment as success.
 * Booking status stays deposit_paid / confirmed.
 */
export async function completeBalanceForBooking(
  bookingId: number,
  opts?: { paymentId?: number }
): Promise<{ ok: true; booking: BookingRow } | { ok: false; error: string }> {
  const booking = await getBookingById(bookingId);
  if (!booking) return { ok: false, error: "Booking not found" };
  if (
    booking.status !== "deposit_paid" &&
    booking.status !== "confirmed" &&
    booking.status !== "completed"
  ) {
    return { ok: false, error: "Booking is not ready for balance payment" };
  }

  const pool = getPool();

  if (opts?.paymentId) {
    await pool.query(
      `UPDATE payments SET status = 'success'
       WHERE id = :id AND booking_id = :booking_id AND status = 'pending'`,
      { id: opts.paymentId, booking_id: bookingId }
    );
  } else {
    const [payRows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM payments
       WHERE booking_id = :booking_id
         AND status = 'pending'
         AND order_id LIKE 'VKB-%'
       ORDER BY id DESC LIMIT 1`,
      { booking_id: bookingId }
    );
    const pay = payRows[0] as { id: number } | undefined;
    if (!pay) {
      // Idempotent: already paid in full?
      const [sumRows] = await pool.query<RowDataPacket[]>(
        `SELECT COALESCE(SUM(amount), 0) AS paid
         FROM payments WHERE booking_id = :id AND status = 'success'`,
        { id: bookingId }
      );
      const paid = Number((sumRows[0] as { paid: number | string }).paid || 0);
      if (paid + 0.009 >= booking.total_amount) {
        return { ok: true, booking };
      }
      return { ok: false, error: "No pending balance payment found" };
    }
    await pool.query(`UPDATE payments SET status = 'success' WHERE id = :id`, {
      id: pay.id,
    });
  }

  const updated = await getBookingById(bookingId);
  if (!updated) return { ok: false, error: "Booking missing after update" };

  const to = updated.contact_email || updated.customer_email || "";
  if (to) {
    const mail = bookingBalancePaidEmail({
      customerName: updated.contact_name || updated.customer_name || "there",
      bookingId: updated.id,
      eventDate: updated.event_date,
      totalAmount: updated.total_amount,
    });
    mail.to = to;
    await sendEmail(mail).catch((err) => console.error("email failed", err));
  }

  return { ok: true, booking: updated };
}
