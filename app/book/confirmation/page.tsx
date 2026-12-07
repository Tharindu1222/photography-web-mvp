import Link from "next/link";
import PageHero from "@/components/home/PageHero";
import SandboxDepositSync from "@/components/booking/SandboxDepositSync";
import { CONTAINER } from "@/components/home/styles";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  getBookingById,
  getBookingPaidTotal,
  remainingBalance,
} from "@/lib/bookings";
import { getPayHereMode } from "@/lib/payhere";
import { redirect } from "next/navigation";

export const metadata = { title: "Booking confirmation" };

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ bookingId?: string; purpose?: string }>;
}) {
  const session = await getCustomerSession();
  if (!session) redirect("/login");

  const { bookingId: raw, purpose: purposeRaw } = await searchParams;
  const purpose = purposeRaw === "balance" ? "balance" : "deposit";
  const bookingId = Number(raw);
  const booking =
    Number.isInteger(bookingId) && bookingId > 0
      ? await getBookingById(bookingId)
      : null;

  if (booking && booking.customer_id !== session.id) redirect("/account");

  const paidTotal = booking ? await getBookingPaidTotal(booking.id) : 0;
  const remaining = booking
    ? remainingBalance(
        booking.total_amount,
        booking.deposit_amount,
        booking.status,
        paidTotal
      )
    : 0;
  const fullyPaid = !!booking && remaining <= 0 && paidTotal > 0;
  const depositDone =
    booking &&
    (booking.status === "deposit_paid" || booking.status === "confirmed");

  const needsSandboxSync =
    !!booking &&
    getPayHereMode() === "sandbox" &&
    ((purpose === "deposit" && booking.status === "pending_payment") ||
      (purpose === "balance" &&
        remaining > 0 &&
        (booking.status === "deposit_paid" || booking.status === "confirmed")));

  const title = fullyPaid
    ? "Payment complete"
    : purpose === "balance"
      ? depositDone
        ? "Balance received"
        : "Thank you"
      : depositDone
        ? "Deposit received"
        : "Thank you";

  const copy = booking
    ? fullyPaid
      ? "Your package is fully paid. Thank you."
      : purpose === "balance" && remaining <= 0
        ? "Your remaining balance is paid."
        : purpose === "deposit" && depositDone
          ? "Your order is in. We are waiting for photographer approval and will notify you by email."
          : booking.status === "pending_payment" || needsSandboxSync
            ? "Confirming your PayHere sandbox payment…"
            : `Current status: ${booking.status.replaceAll("_", " ")}.`
    : "Your payment return was received.";

  return (
    <div className="bg-black text-white">
      <PageHero eyebrow="Confirmation" title={title} copy={copy} />
      <div className={`${CONTAINER} space-y-4 pb-24 text-sm`}>
        {booking && needsSandboxSync && (
          <SandboxDepositSync
            bookingId={booking.id}
            needsSync
            purpose={purpose}
          />
        )}

        {booking && (
          <div className="space-y-3 border border-white/10 p-6">
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
              Order #{booking.id}
            </p>
            <p className="font-display text-2xl">{booking.package_name}</p>
            <p>Date: {booking.event_date}</p>
            <div className="grid gap-2 border border-white/10 bg-white/[0.02] p-3 sm:grid-cols-3">
              <p>
                Package total
                <br />
                <span className="text-white">{formatLKR(booking.total_amount)}</span>
              </p>
              <p>
                Paid
                <br />
                <span className="text-[#E5A93C]">{formatLKR(paidTotal)}</span>
              </p>
              <p>
                Remaining
                <br />
                <span className="text-white">{formatLKR(remaining)}</span>
              </p>
            </div>
            {booking.status === "deposit_paid" && remaining > 0 && (
              <p className="text-[#E5A93C]">
                Waiting for photographer approval
              </p>
            )}
          </div>
        )}
        <div className="flex flex-wrap gap-4">
          {booking &&
            (booking.status === "pending_payment" ? (
              <Link
                href={`/book/pay/${booking.id}`}
                className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black"
              >
                Retry deposit
              </Link>
            ) : remaining > 0 ? (
              <Link
                href={`/book/pay-balance/${booking.id}`}
                className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black"
              >
                Pay remaining
              </Link>
            ) : (
              <Link
                href={`/account/bookings/${booking.id}`}
                className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black"
              >
                View order
              </Link>
            ))}
          <Link
            href="/account/bookings"
            className="border border-white/20 px-5 py-3 text-[11px] tracking-[0.2em] uppercase"
          >
            My bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
