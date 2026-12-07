import { notFound, redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import BookingDetailClient from "@/components/account/BookingDetailClient";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  getBookingById,
  getBookingPaidTotal,
  parseAddonsJson,
  remainingBalance,
} from "@/lib/bookings";
import { getPool } from "@/lib/db";

export const metadata = { title: "Booking detail" };

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCustomerSession();
  if (!session) redirect("/login");

  const { id: raw } = await params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) notFound();

  const booking = await getBookingById(id);
  if (!booking || booking.customer_id !== session.id) notFound();

  // Incomplete deposits stay on the pay flow, not the account bookings list.
  if (booking.status === "pending_payment") {
    redirect(`/book/pay/${id}`);
  }
  if (booking.status === "cancelled") {
    redirect("/account/bookings");
  }

  const pool = getPool();
  const [payments] = await pool.query<RowDataPacket[]>(
    `SELECT id, order_id, amount, currency, status, created_at
     FROM payments WHERE booking_id = :id ORDER BY created_at DESC`,
    { id }
  );
  const paidTotal = await getBookingPaidTotal(id);
  const remaining = remainingBalance(
    booking.total_amount,
    booking.deposit_amount,
    booking.status,
    paidTotal
  );

  return (
    <BookingDetailClient
      booking={{
        id: booking.id,
        status: booking.status,
        event_date: booking.event_date,
        contact_name: booking.contact_name || "",
        contact_phone: booking.contact_phone || "",
        contact_email: booking.contact_email || "",
        event_location: booking.event_location,
        event_city: booking.event_city || "",
        event_province: booking.event_province || "",
        event_notes: booking.event_notes,
        package_name: booking.package_name,
        package_price: booking.package_price,
        total_amount: booking.total_amount,
        deposit_amount: booking.deposit_amount,
        discount_label: booking.discount_label || "",
        discount_amount: booking.discount_amount,
        addons_json: parseAddonsJson(booking.addons_json),
        paid_total: paidTotal,
        remaining,
        payments: payments.map((p) => ({
          id: p.id as number,
          order_id: String(p.order_id),
          amount: Number(p.amount),
          currency: String(p.currency),
          status: String(p.status),
          created_at: String(p.created_at),
        })),
      }}
    />
  );
}
