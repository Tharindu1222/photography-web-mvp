"use client";

import Link from "next/link";

type Payment = {
  id: number;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
};

type Booking = {
  id: number;
  status: string;
  event_date: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  event_location: string;
  event_city: string;
  event_province: string;
  event_notes: string;
  package_name?: string;
  package_price: number;
  total_amount: number;
  deposit_amount: number;
  discount_label: string;
  discount_amount: number;
  addons_json: Array<{ id: number; name: string; price: number }>;
  payments: Payment[];
  paid_total: number;
  remaining: number;
};

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
        {label}
      </p>
      <p className="text-sm text-white">{value || "—"}</p>
    </div>
  );
}

function paymentLabel(orderId: string, amount: number, depositAmount: number) {
  if (orderId.startsWith("VKB-")) return "Balance";
  if (Math.abs(amount - depositAmount) < 0.02) return "Deposit";
  return orderId.startsWith("VK-") ? "Deposit" : "Payment";
}

export default function BookingDetailClient({ booking }: { booking: Booking }) {
  const remaining = booking.remaining;
  const canPayBalance =
    remaining > 0 &&
    (booking.status === "deposit_paid" ||
      booking.status === "confirmed" ||
      booking.status === "completed");

  const successPayments = booking.payments.filter(
    (p) => p.status === "success" || p.status === "2" || p.status === "paid"
  );

  return (
    <div className="space-y-8">
      <div className="border border-white/10 p-6 space-y-3">
        <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
          Order #{booking.id}
        </p>
        <p className="font-display text-2xl">{booking.package_name}</p>
        <p className="text-sm text-[#8E8E93]">Date: {booking.event_date}</p>

        {booking.status === "deposit_paid" && (
          <p className="border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-3 py-2 text-sm text-[#E5A93C]">
            Waiting for photographer approval. We will notify you by email once
            confirmed.
          </p>
        )}
        {booking.status === "confirmed" && (
          <p className="border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
            Your booking is confirmed by the photographer.
          </p>
        )}
        {booking.status === "completed" && (
          <div className="space-y-2">
            <p className="border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-sm text-sky-100">
              Your shoot is marked complete.
            </p>
            {remaining > 0 ? (
              <p className="border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-3 py-2 text-sm text-[#E5A93C]">
                A balance of {formatLKR(remaining)} is still outstanding.
              </p>
            ) : (
              <p className="border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                Payment is fully settled. Thank you.
              </p>
            )}
          </div>
        )}
        {booking.status === "declined" && (
          <p className="border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            This booking was declined. Contact us if you need help.
          </p>
        )}

        <div className="grid gap-2 border border-white/10 bg-white/[0.02] p-3 text-sm sm:grid-cols-3">
          <div>
            <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E8E93]">
              Package total
            </p>
            <p className="mt-1 text-white">{formatLKR(booking.total_amount)}</p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E8E93]">
              Paid so far
            </p>
            <p className="mt-1 text-[#E5A93C]">
              {formatLKR(booking.paid_total)}
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E8E93]">
              Remaining
            </p>
            <p className="mt-1 text-white">{formatLKR(remaining)}</p>
          </div>
        </div>

        <ul className="text-sm text-[#8E8E93]">
          <li>Base package: {formatLKR(booking.package_price)}</li>
          {(booking.addons_json || []).map((a) => (
            <li key={a.id}>
              + {a.name}: {formatLKR(a.price)}
            </li>
          ))}
          {booking.discount_amount > 0 && (
            <li className="text-[#E5A93C]">
              − Discount{booking.discount_label ? ` (${booking.discount_label})` : ""}:{" "}
              {formatLKR(booking.discount_amount)}
            </li>
          )}
        </ul>
      </div>

      <div className="flex flex-wrap gap-3">
        {booking.status === "pending_payment" && (
          <Link
            href={`/book/pay/${booking.id}`}
            className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black"
          >
            Pay deposit
          </Link>
        )}
        {canPayBalance && (
          <Link
            href={`/book/pay-balance/${booking.id}`}
            className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black"
          >
            Pay remaining {formatLKR(remaining)}
          </Link>
        )}
        <Link
          href={`/account/bookings/${booking.id}/invoice`}
          className="border border-white/20 px-5 py-3 text-[11px] tracking-[0.2em] uppercase"
        >
          Invoice
        </Link>
      </div>

      <div>
        <h2 className="mb-3 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
          Payment history
        </h2>
        <ul className="space-y-2">
          {successPayments.length === 0 &&
          booking.status === "pending_payment" ? (
            <li className="border border-white/10 px-4 py-3 text-sm text-[#8E8E93]">
              No payments yet.
            </li>
          ) : (
            <>
              {(successPayments.length > 0
                ? successPayments
                : booking.status !== "pending_payment"
                  ? [
                      {
                        id: 0,
                        order_id: "Deposit",
                        amount: booking.deposit_amount,
                        currency: "LKR",
                        status: "success",
                        created_at: "",
                      },
                    ]
                  : []
              ).map((p) => {
                const kind = paymentLabel(
                  p.order_id,
                  p.amount,
                  booking.deposit_amount
                );
                return (
                  <li
                    key={p.id || `${kind}-${p.amount}`}
                    className="flex flex-wrap justify-between gap-2 border border-white/10 px-4 py-3 text-sm"
                  >
                    <span>
                      {kind}
                      {p.order_id &&
                      p.order_id !== "Deposit" &&
                      p.order_id !== "Balance"
                        ? ` · ${p.order_id}`
                        : ""}{" "}
                      · <span className="text-emerald-300">success</span>
                    </span>
                    <span>
                      {formatLKR(p.amount)} {p.currency}
                    </span>
                  </li>
                );
              })}
              {remaining > 0 &&
                booking.status !== "pending_payment" &&
                booking.status !== "cancelled" && (
                  <li className="flex flex-wrap items-center justify-between gap-3 border border-dashed border-white/15 px-4 py-3 text-sm">
                    <span>
                      Remaining balance ·{" "}
                      <span className="text-[#E5A93C]">pending</span>
                    </span>
                    <span className="flex flex-wrap items-center gap-3">
                      <span>{formatLKR(remaining)} LKR</span>
                      {canPayBalance && (
                        <Link
                          href={`/book/pay-balance/${booking.id}`}
                          className="bg-[#E5A93C] px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase text-black"
                        >
                          Pay now
                        </Link>
                      )}
                    </span>
                  </li>
                )}
            </>
          )}
        </ul>
      </div>

      <div className="space-y-4 border border-white/10 p-6">
        <h2 className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
          Customer & event details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Detail label="Name" value={booking.contact_name} />
          </div>
          <Detail label="Mobile" value={booking.contact_phone} />
          <Detail label="Email" value={booking.contact_email} />
          <div className="sm:col-span-2">
            <Detail label="Venue" value={booking.event_location} />
          </div>
          <Detail label="City" value={booking.event_city} />
          <Detail label="Province" value={booking.event_province} />
        </div>
        <Detail label="Notes" value={booking.event_notes} />
      </div>
    </div>
  );
}
