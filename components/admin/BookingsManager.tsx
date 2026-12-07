"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Booking = {
  id: number;
  status: string;
  event_date: string;
  event_location: string;
  event_city?: string;
  event_province?: string;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  package_name?: string;
  customer_name?: string;
  customer_email?: string;
  total_amount: number;
  deposit_amount: number;
  paid_total?: number;
  remaining_balance?: number;
};

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

function formatShootDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-LK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusTone(status: string) {
  switch (status) {
    case "confirmed":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-200";
    case "completed":
      return "border-sky-500/40 bg-sky-500/10 text-sky-100";
    case "deposit_paid":
      return "border-[#E5A93C]/45 bg-[#E5A93C]/10 text-[#E5A93C]";
    case "pending_payment":
      return "border-white/20 bg-white/[0.04] text-[#8E8E93]";
    case "declined":
      return "border-red-500/40 bg-red-500/10 text-red-200";
    case "cancelled":
      return "border-white/15 bg-white/[0.03] text-[#8E8E93]";
    default:
      return "border-white/15 text-[#8E8E93]";
  }
}

const FILTERS = [
  "all",
  "deposit_paid",
  "pending_payment",
  "confirmed",
  "completed",
  "declined",
  "cancelled",
] as const;

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
      {children}
    </p>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E8E93]">
        {label}
      </p>
      <p className="text-sm text-white">{value || "—"}</p>
    </div>
  );
}

export default function BookingsManager() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const highlightParam = searchParams.get("highlight");
  const statusParam = searchParams.get("status");
  const initialFilter =
    statusParam && (FILTERS as readonly string[]).includes(statusParam)
      ? (statusParam as (typeof FILTERS)[number])
      : "deposit_paid";

  const [filter, setFilter] = useState<(typeof FILTERS)[number]>(initialFilter);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [highlightId, setHighlightId] = useState<number | null>(
    highlightParam && /^\d+$/.test(highlightParam)
      ? Number(highlightParam)
      : null
  );
  const highlightRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (statusParam && (FILTERS as readonly string[]).includes(statusParam)) {
      setFilter(statusParam as (typeof FILTERS)[number]);
    }
    if (highlightParam && /^\d+$/.test(highlightParam)) {
      setHighlightId(Number(highlightParam));
    }
  }, [statusParam, highlightParam]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = filter === "all" ? "" : `?status=${filter}`;
      const res = await fetch(`/api/admin/bookings${qs}`);
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not load bookings"
        );
      }
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Load failed");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (loading || highlightId == null) return;
    const el = highlightRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [loading, highlightId, bookings]);

  async function act(id: number, action: "approve" | "decline" | "complete") {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Action failed"
        );
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  }

  function confirmComplete(booking: Booking, remaining: number) {
    const paidOk = remaining <= 0;
    const future =
      booking.event_date > new Date().toISOString().slice(0, 10);
    const lines = [
      `Mark Order #${booking.id} as shoot complete?`,
      "",
      paidOk
        ? "Payment: fully paid."
        : `Payment: still to collect ${formatLKR(remaining)}. You can complete anyway.`,
    ];
    if (future) {
      lines.push("", "Note: shoot date is still in the future.");
    }
    lines.push("", "Customer will get an email.");
    if (!window.confirm(lines.join("\n"))) return;
    void act(booking.id, "complete");
  }

  return (
    <div className="space-y-8">
      <div className="border border-white/10 bg-white/[0.02] p-3">
        <p className="mb-3 px-1 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
          Filter by status
        </p>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                setHighlightId(null);
                router.replace(
                  f === "all" ? "/admin/bookings" : `/admin/bookings?status=${f}`
                );
              }}
              className={`border px-3 py-2 text-[10px] tracking-[0.15em] uppercase transition ${
                filter === f
                  ? "border-[#E5A93C] bg-[#E5A93C]/10 text-[#E5A93C]"
                  : "border-white/12 text-[#8E8E93] hover:border-white/30 hover:text-white"
              }`}
            >
              {f.replaceAll("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-[#8E8E93]">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="border border-dashed border-white/15 px-6 py-12 text-center">
          <p className="text-sm text-[#8E8E93]">No bookings in this view.</p>
        </div>
      ) : (
        <ul className="space-y-5">
          {bookings.map((b) => {
            const name = b.contact_name || b.customer_name || "Customer";
            const phone = b.contact_phone || "—";
            const email = b.contact_email || b.customer_email || "—";
            const place = [b.event_location, b.event_city, b.event_province]
              .filter(Boolean)
              .join(", ");
            const paidTotal =
              typeof b.paid_total === "number"
                ? b.paid_total
                : b.status === "pending_payment"
                  ? 0
                  : b.deposit_amount;
            const remaining =
              typeof b.remaining_balance === "number"
                ? b.remaining_balance
                : Math.max(0, b.total_amount - paidTotal);
            const fullyPaid = remaining <= 0 && paidTotal > 0;
            const advanceOnly =
              !fullyPaid && paidTotal > 0 && paidTotal < b.total_amount;
            const nothingPaid = paidTotal <= 0;
            const paymentHeadline = fullyPaid
              ? "Fully paid"
              : advanceOnly
                ? "Advance only — balance still due"
                : nothingPaid
                  ? "No payment yet"
                  : "Payment update needed";

            const isHighlighted = highlightId === b.id;
            return (
              <li
                key={b.id}
                ref={isHighlighted ? highlightRef : undefined}
                className={`overflow-hidden border bg-gradient-to-b from-white/[0.035] to-transparent transition ${
                  isHighlighted
                    ? "border-[#E5A93C] ring-1 ring-[#E5A93C]/40"
                    : "border-white/10"
                }`}
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-[11px] tracking-[0.18em] uppercase text-[#8E8E93]">
                      Order #{b.id}
                    </p>
                    <span
                      className={`border px-2.5 py-1 text-[10px] tracking-[0.16em] uppercase ${statusTone(
                        b.status
                      )}`}
                    >
                      {b.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  {b.status === "deposit_paid" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => act(b.id, "approve")}
                        className="bg-[#E5A93C] px-4 py-2 text-[10px] tracking-[0.15em] uppercase text-black disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => act(b.id, "decline")}
                        className="border border-white/20 px-4 py-2 text-[10px] tracking-[0.15em] uppercase hover:border-white/40 disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                  {b.status === "confirmed" && (
                    <button
                      type="button"
                      disabled={busyId === b.id}
                      onClick={() => confirmComplete(b, remaining)}
                      className="border border-sky-400/50 bg-sky-500/10 px-4 py-2 text-[10px] tracking-[0.15em] uppercase text-sky-100 hover:bg-sky-500/20 disabled:opacity-50"
                    >
                      Mark shoot complete
                    </button>
                  )}
                </div>

                <div className="grid gap-0 lg:grid-cols-[220px_minmax(0,1fr)]">
                  {/* Shoot date */}
                  <div className="border-b border-white/10 bg-[#E5A93C]/[0.07] px-5 py-5 lg:border-b-0 lg:border-r">
                    <SectionLabel>Shoot date</SectionLabel>
                    <p className="mt-3 font-display text-[1.65rem] leading-tight text-[#E5A93C]">
                      {formatShootDate(b.event_date)}
                    </p>
                    <p className="mt-2 text-xs text-[#8E8E93]">{b.event_date}</p>
                  </div>

                  <div className="space-y-0">
                    {/* Package */}
                    <div className="border-b border-white/10 px-5 py-5">
                      <SectionLabel>Package</SectionLabel>
                      <p className="mt-2 font-display text-2xl text-white">
                        {b.package_name || "Package"}
                      </p>
                    </div>

                    {/* Customer + venue */}
                    <div className="border-b border-white/10 px-5 py-5">
                      <SectionLabel>Customer & venue</SectionLabel>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <Field label="Name" value={name} />
                        <Field label="Mobile" value={phone} />
                        <Field label="Email" value={email} />
                        <Field label="Venue" value={place || "—"} />
                      </div>
                    </div>

                    {/* Payment */}
                    <div className="px-5 py-5">
                      <SectionLabel>Payment</SectionLabel>
                      <div
                        className={`mt-3 border px-4 py-3 text-sm ${
                          fullyPaid
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                            : advanceOnly
                              ? "border-[#E5A93C]/40 bg-[#E5A93C]/10 text-[#E5A93C]"
                              : "border-white/15 bg-white/[0.03] text-[#8E8E93]"
                        }`}
                      >
                        <p className="font-medium">{paymentHeadline}</p>
                        <p className="mt-1 text-xs opacity-80">
                          {fullyPaid
                            ? `Customer paid the full ${formatLKR(b.total_amount)}. Nothing left to collect.`
                            : advanceOnly
                              ? `Only the advance is in. Still collect ${formatLKR(remaining)} before / after the shoot.`
                              : `Expected advance is ${formatLKR(b.deposit_amount)}. No successful PayHere payment recorded yet.`}
                        </p>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="border border-white/10 bg-black/30 px-4 py-3">
                          <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E8E93]">
                            Package total
                          </p>
                          <p className="mt-2 text-lg text-white">
                            {formatLKR(b.total_amount)}
                          </p>
                        </div>
                        <div className="border border-white/10 bg-black/30 px-4 py-3">
                          <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E8E93]">
                            Expected advance
                          </p>
                          <p className="mt-2 text-lg text-white">
                            {formatLKR(b.deposit_amount)}
                          </p>
                          <p className="mt-1 text-[11px] text-[#8E8E93]">
                            What the booking asked for first
                          </p>
                        </div>
                        <div className="border border-[#E5A93C]/30 bg-[#E5A93C]/10 px-4 py-3">
                          <p className="text-[10px] tracking-[0.16em] uppercase text-[#E5A93C]/80">
                            Paid so far
                          </p>
                          <p className="mt-2 text-lg text-[#E5A93C]">
                            {formatLKR(paidTotal)}
                          </p>
                          <p className="mt-1 text-[11px] text-[#E5A93C]/70">
                            Real PayHere success total
                          </p>
                        </div>
                        <div
                          className={`border px-4 py-3 ${
                            fullyPaid
                              ? "border-emerald-500/30 bg-emerald-500/10"
                              : "border-white/10 bg-black/30"
                          }`}
                        >
                          <p
                            className={`text-[10px] tracking-[0.16em] uppercase ${
                              fullyPaid ? "text-emerald-200/80" : "text-[#8E8E93]"
                            }`}
                          >
                            Still to collect
                          </p>
                          <p
                            className={`mt-2 text-lg ${
                              fullyPaid ? "text-emerald-100" : "text-white"
                            }`}
                          >
                            {formatLKR(remaining)}
                          </p>
                          <p
                            className={`mt-1 text-[11px] ${
                              fullyPaid ? "text-emerald-200/70" : "text-[#8E8E93]"
                            }`}
                          >
                            {fullyPaid ? "All clear" : "Balance left"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
