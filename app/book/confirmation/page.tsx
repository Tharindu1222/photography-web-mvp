import SandboxDepositSync from "@/components/booking/SandboxDepositSync";
import ConfirmationView from "@/components/booking/ConfirmationView";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  getBookingById,
  getBookingPaidTotal,
  remainingBalance,
} from "@/lib/bookings";
import { getPayHereMode } from "@/lib/payhere";
import { redirect } from "next/navigation";

export const metadata = { title: "Booking confirmation" };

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
    (booking.status === "deposit_paid" ||
      booking.status === "confirmed" ||
      booking.status === "completed");

  const needsSandboxSync =
    !!booking &&
    getPayHereMode() === "sandbox" &&
    ((purpose === "deposit" && booking.status === "pending_payment") ||
      (purpose === "balance" &&
        remaining > 0 &&
        (booking.status === "deposit_paid" ||
          booking.status === "confirmed" ||
          booking.status === "completed")));

  if (!booking) {
    return (
      <ConfirmationView
        title="Thank you"
        copy="Your payment return was received. Open your bookings to see the latest status."
        orderId={0}
        packageName="Your booking"
        eventDate=""
        total={0}
        paid={0}
        remaining={0}
        statusNote="Payment return received"
        statusTone="muted"
        primaryHref="/account/bookings"
        primaryLabel="My bookings"
      />
    );
  }

  const title = fullyPaid
    ? "You’re all set"
    : purpose === "balance"
      ? remaining <= 0
        ? "Balance received"
        : "Thank you"
      : depositDone
        ? "Deposit received"
        : "Thank you";

  const copy = fullyPaid
    ? "Your package is fully paid. We’ll take it from here and keep you updated by email."
    : purpose === "balance" && remaining <= 0
      ? "Your remaining balance is paid. Thank you."
      : purpose === "deposit" && depositDone
        ? "Your order is in. We’re waiting for photographer approval and will email you next."
        : booking.status === "pending_payment" || needsSandboxSync
          ? "Confirming your PayHere sandbox payment…"
          : `Current status: ${booking.status.replaceAll("_", " ")}.`;

  const statusNote = fullyPaid
    ? "Fully paid"
    : booking.status === "deposit_paid"
      ? "Waiting for photographer approval"
      : booking.status === "confirmed"
        ? "Confirmed — balance still due"
        : booking.status === "completed"
          ? remaining > 0
            ? "Shoot complete — balance still due"
            : "Shoot complete"
          : booking.status === "pending_payment"
            ? "Confirming payment"
            : booking.status.replaceAll("_", " ");

  const refinedTone =
    fullyPaid
      ? "green"
      : booking.status === "deposit_paid"
        ? "gold"
        : booking.status === "confirmed" || booking.status === "completed"
          ? "green"
          : "muted";

  const primaryHref =
    booking.status === "pending_payment"
      ? `/book/pay/${booking.id}`
      : remaining > 0
        ? `/book/pay-balance/${booking.id}`
        : `/account/bookings/${booking.id}`;

  const primaryLabel =
    booking.status === "pending_payment"
      ? "Retry deposit"
      : remaining > 0
        ? "Pay remaining"
        : "View order";

  return (
    <ConfirmationView
      title={title}
      copy={copy}
      orderId={booking.id}
      packageName={booking.package_name || "Package"}
      eventDate={booking.event_date}
      total={booking.total_amount}
      paid={paidTotal}
      remaining={remaining}
      statusNote={statusNote}
      statusTone={refinedTone}
      primaryHref={primaryHref}
      primaryLabel={primaryLabel}
      syncSlot={
        needsSandboxSync ? (
          <SandboxDepositSync
            bookingId={booking.id}
            needsSync
            purpose={purpose}
          />
        ) : null
      }
    />
  );
}
