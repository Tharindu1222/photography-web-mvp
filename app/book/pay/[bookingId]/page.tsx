import { notFound, redirect } from "next/navigation";
import PageHero from "@/components/home/PageHero";
import PayHereCheckout from "@/components/booking/PayHereCheckout";
import { CONTAINER } from "@/components/home/styles";
import { getCustomerSession } from "@/lib/customer-auth";
import { getBookingById } from "@/lib/bookings";

export const metadata = { title: "Pay deposit" };

export default async function PayBookingPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const session = await getCustomerSession();
  if (!session) redirect("/login?next=/book");

  const { bookingId: raw } = await params;
  const bookingId = Number(raw);
  if (!Number.isInteger(bookingId) || bookingId < 1) notFound();

  const booking = await getBookingById(bookingId);
  if (!booking || booking.customer_id !== session.id) notFound();
  if (booking.status !== "pending_payment") {
    redirect(`/book/confirmation?bookingId=${bookingId}`);
  }

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Payment"
        title="Deposit checkout"
        copy={`Booking #${bookingId} · Rs. ${booking.deposit_amount.toLocaleString("en-LK")} via PayHere`}
      />
      <div className={`${CONTAINER} pb-24`}>
        <PayHereCheckout bookingId={bookingId} />
      </div>
    </div>
  );
}
