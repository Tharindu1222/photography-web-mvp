import { notFound, redirect } from "next/navigation";
import PageHero from "@/components/home/PageHero";
import PayHereCheckout from "@/components/booking/PayHereCheckout";
import { CONTAINER } from "@/components/home/styles";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  getBookingById,
  getBookingPaidTotal,
  remainingBalance,
} from "@/lib/bookings";

export const metadata = { title: "Pay remaining balance" };

export default async function PayBalancePage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const session = await getCustomerSession();
  if (!session) redirect("/login?next=/account/bookings");

  const { bookingId: raw } = await params;
  const bookingId = Number(raw);
  if (!Number.isInteger(bookingId) || bookingId < 1) notFound();

  const booking = await getBookingById(bookingId);
  if (!booking || booking.customer_id !== session.id) notFound();

  if (
    booking.status !== "deposit_paid" &&
    booking.status !== "confirmed" &&
    booking.status !== "completed"
  ) {
    redirect(`/account/bookings/${bookingId}`);
  }

  const paid = await getBookingPaidTotal(booking.id);
  const remaining = remainingBalance(
    booking.total_amount,
    booking.deposit_amount,
    booking.status,
    paid
  );
  if (remaining <= 0) {
    redirect(`/account/bookings/${bookingId}`);
  }

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Payment"
        title="Pay remaining balance"
        copy={`Booking #${bookingId} · Rs. ${remaining.toLocaleString("en-LK")} via PayHere`}
      />
      <div className={`${CONTAINER} pb-24`}>
        <PayHereCheckout bookingId={bookingId} purpose="balance" />
      </div>
    </div>
  );
}
