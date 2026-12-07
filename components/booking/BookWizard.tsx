"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildDiscountResolveBody,
  quotesMatch,
} from "@/lib/booking-quote";
import { computeQuote, type Quote } from "@/lib/pricing";

type PackageOption = {
  id: number;
  name: string;
  subtitle: string;
  price: number;
  category: string;
};

type Addon = {
  id: number;
  name: string;
  price: number;
};

type ResolvedDiscount = {
  id: number;
  name: string;
  code: string | null;
  type: "percent" | "fixed";
  value: number;
};

async function resolveDiscountForQuote(input: {
  packageId: number;
  eventDate: string;
  code: string;
}) {
  const response = await fetch("/api/discounts/resolve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildDiscountResolveBody(input)),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || "Invalid or unavailable discount code");
  }
  return (data?.discount || null) as ResolvedDiscount | null;
}

const STEPS = ["Date", "Package", "Details", "Review"] as const;

const VELVET_CATEGORY_ORDER = [
  "Pre-Shoot",
  "Engagement",
  "Wedding",
  "Special Offer",
] as const;

/** Non-wedding packages used on Shutter Vibes (shared calendar with Velvet). */
const SHUTTER_CATEGORY_ORDER = ["Pre-Shoot", "Engagement"] as const;

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

function monthMatrix(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function ymd(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDisplayDate(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-LK", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const fieldClass =
  "w-full border border-white/12 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#E5A93C]";
const btnGhost =
  "border border-white/15 px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:border-white/35 hover:text-white";
const btnGold =
  "bg-[#E5A93C] px-6 py-2.5 text-[10px] tracking-[0.2em] uppercase text-black transition hover:bg-[#f0bf5f] disabled:cursor-not-allowed disabled:opacity-40";

export default function BookWizard({
  initialDepositPercent,
  initialPackageId = null,
  brand = "velvet",
}: {
  initialDepositPercent: number;
  initialPackageId?: number | null;
  brand?: "velvet" | "shutter";
}) {
  const router = useRouter();
  const bookPath = brand === "shutter" ? "/shutter-vibes/book" : "/book";
  const today = useMemo(() => new Date(), []);
  const [step, setStep] = useState(0);
  const [cursor, setCursor] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [reserved, setReserved] = useState<string[]>([]);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [tentative, setTentative] = useState<string[]>([]);
  const [eventDate, setEventDate] = useState("");
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [packageId, setPackageId] = useState<number | null>(initialPackageId);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<number[]>([]);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [location, setLocation] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [notes, setNotes] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const [discount, setDiscount] = useState<ResolvedDiscount | null>(null);
  const [discountError, setDiscountError] = useState("");
  const [discountLoading, setDiscountLoading] = useState(false);
  const discountRequestId = useRef(0);
  const [authoritativeQuote, setAuthoritativeQuote] = useState<Quote | null>(
    null
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const validInitialDepositPercent =
    Number.isFinite(initialDepositPercent) &&
    initialDepositPercent > 0 &&
    initialDepositPercent <= 100;
  const [depositPercent, setDepositPercent] = useState<number | null>(
    validInitialDepositPercent ? initialDepositPercent : null
  );
  const [depositSettingsStatus, setDepositSettingsStatus] = useState<
    "loading" | "ready" | "error"
  >(validInitialDepositPercent ? "ready" : "error");

  const selectedPackage = packages.find((p) => p.id === packageId) || null;
  const addonTotal = addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((s, a) => s + a.price, 0);
  const calculatedQuote =
    depositPercent === null
      ? null
      : computeQuote({
          packagePrice: selectedPackage?.price || 0,
          addonPrices: addons
            .filter((a) => selectedAddons.includes(a.id))
            .map((a) => a.price),
          discountType: discount?.type,
          discountValue: discount?.value,
          depositPercent,
        });
  const quote = authoritativeQuote ?? calculatedQuote;
  const total = quote?.total ?? (selectedPackage?.price || 0) + addonTotal;
  const deposit = quote?.depositAmount ?? null;
  const balance = quote?.balanceAmount ?? null;
  const displayedDepositPercent = quote?.depositPercent ?? depositPercent;
  const discountCodeReady =
    !discountCode.trim() ||
    discount?.code?.toLowerCase() === discountCode.trim().toLowerCase();

  const packageGroups = useMemo(() => {
    const allowed =
      brand === "shutter"
        ? new Set<string>(SHUTTER_CATEGORY_ORDER)
        : null;
    const filtered = allowed
      ? packages.filter((p) => allowed.has(p.category))
      : packages;
    const order: string[] = [
      ...(brand === "shutter"
        ? SHUTTER_CATEGORY_ORDER
        : VELVET_CATEGORY_ORDER),
    ];
    for (const p of filtered) {
      if (!order.includes(p.category)) order.push(p.category);
    }
    return order
      .map((category) => ({
        category,
        items: filtered.filter((p) => p.category === category),
      }))
      .filter((g) => g.items.length > 0);
  }, [packages, brand]);

  useEffect(() => {
    fetch("/api/auth/customer/me")
      .then(async (r) => {
        setAuthed(r.ok);
        if (!r.ok) return;
        const data = await r.json().catch(() => null);
        const c = data?.customer;
        if (!c) return;
        if (c.name) setContactName((prev) => prev || c.name);
        if (c.phone) setContactPhone((prev) => prev || c.phone);
        if (c.email) setContactEmail((prev) => prev || c.email);
      })
      .catch(() => setAuthed(false));
  }, []);

  async function loadDepositSettings() {
    setDepositSettingsStatus("loading");
    setDepositPercent(null);
    try {
      const response = await fetch("/api/settings/booking");
      const data = await response.json().catch(() => null);
      const percent = Number(data?.depositPercent);
      if (
        !response.ok ||
        !Number.isFinite(percent) ||
        percent <= 0 ||
        percent > 100
      ) {
        throw new Error("Invalid booking settings response");
      }
      setDepositPercent(percent);
      setDepositSettingsStatus("ready");
    } catch {
      setDepositSettingsStatus("error");
    }
  }

  useEffect(() => {
    fetch("/api/packages")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const list = data.map((p: PackageOption) => ({
            ...p,
            price: Number(p.price),
          }));
          setPackages(list);
          const allowed =
            brand === "shutter"
              ? new Set<string>(SHUTTER_CATEGORY_ORDER)
              : null;
          const ok =
            initialPackageId &&
            list.some(
              (p: PackageOption) =>
                p.id === initialPackageId &&
                (!allowed || allowed.has(p.category))
            );
          if (ok) setPackageId(initialPackageId);
          else if (brand === "shutter") setPackageId(null);
        }
      })
      .catch(() => setPackages([]));
  }, [initialPackageId, brand]);

  useEffect(() => {
    const from = ymd(cursor.year, cursor.month, 1);
    const to = ymd(
      cursor.year,
      cursor.month,
      new Date(cursor.year, cursor.month + 1, 0).getDate()
    );
    let cancelled = false;
    fetch(`/api/availability?from=${from}&to=${to}`)
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (res.ok && !cancelled) {
          setReserved(Array.isArray(data?.reserved) ? data.reserved : []);
          setBlocked(Array.isArray(data?.blocked) ? data.blocked : []);
          setTentative(Array.isArray(data?.tentative) ? data.tentative : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReserved([]);
          setBlocked([]);
          setTentative([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [cursor.month, cursor.year]);

  useEffect(() => {
    if (!packageId) return;
    fetch(`/api/packages/${packageId}/addons`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAddons(data.map((a: Addon) => ({ ...a, price: Number(a.price) })));
        }
      })
      .catch(() => setAddons([]));
  }, [packageId]);

  useEffect(() => {
    const requestId = ++discountRequestId.current;
    if (!packageId || !eventDate || discountCode.trim()) {
      return;
    }

    let cancelled = false;
    resolveDiscountForQuote({
      packageId,
      eventDate,
      code: discountCode,
    })
      .then((resolved) => {
        if (!cancelled && requestId === discountRequestId.current) {
          setDiscount(resolved);
        }
      })
      .catch(() => {
        if (!cancelled && requestId === discountRequestId.current) {
          setDiscount(null);
        }
      })
      .finally(() => {
        if (!cancelled && requestId === discountRequestId.current) {
          setDiscountLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [discountCode, eventDate, packageId]);

  const cells = monthMatrix(cursor.year, cursor.month);
  const todayStr = ymd(today.getFullYear(), today.getMonth(), today.getDate());

  function toggleAddon(id: number) {
    setAuthoritativeQuote(null);
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function applyDiscountCode() {
    if (!packageId || !eventDate) return;
    const code = discountCode.trim();
    const requestId = ++discountRequestId.current;
    setDiscountLoading(true);
    setDiscountError("");
    try {
      const resolved = await resolveDiscountForQuote({
        packageId,
        eventDate,
        code,
      });
      if (requestId === discountRequestId.current) {
        setDiscount(resolved);
      }
    } catch (err) {
      if (requestId === discountRequestId.current) {
        setDiscount(null);
        setDiscountError(
          err instanceof Error ? err.message : "Could not apply discount"
        );
      }
    } finally {
      if (requestId === discountRequestId.current) {
        setDiscountLoading(false);
      }
    }
  }

  async function submitBooking() {
    setError("");
    if (depositSettingsStatus !== "ready" || depositPercent === null) {
      setError(
        "Deposit settings are unavailable. Retry loading them before booking."
      );
      return;
    }
    if (!quote) {
      setError("Your quote is unavailable. Please review your selections.");
      return;
    }
    if (!authed) {
      router.push(`/login?next=${encodeURIComponent(bookPath)}`);
      return;
    }
    if (
      !packageId ||
      !selectedPackage ||
      !eventDate ||
      !contactName.trim() ||
      !contactPhone.trim() ||
      !contactEmail.trim() ||
      !location.trim() ||
      !city.trim() ||
      !province.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }
    setLoading(true);
    try {
      const freshDiscount = await resolveDiscountForQuote({
        packageId,
        eventDate,
        code: discountCode,
      });
      const freshQuote = computeQuote({
        packagePrice: selectedPackage.price,
        addonPrices: addons
          .filter((addon) => selectedAddons.includes(addon.id))
          .map((addon) => addon.price),
        discountType: freshDiscount?.type,
        discountValue: freshDiscount?.value,
        depositPercent,
      });
      if (!authoritativeQuote && !quotesMatch(quote, freshQuote)) {
        setDiscount(freshDiscount);
        setDiscountError("");
        setError(
          "Your quote changed while you were reviewing it. Please review the updated totals and submit again."
        );
        return;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          package_id: packageId,
          event_date: eventDate,
          contact_name: contactName.trim(),
          contact_phone: contactPhone.trim(),
          contact_email: contactEmail.trim(),
          event_location: location.trim(),
          event_city: city.trim(),
          event_province: province.trim(),
          event_notes: notes.trim(),
          addon_ids: selectedAddons,
          discountCode: discountCode.trim() || undefined,
          expectedTotal: quote.total,
          expectedDeposit: quote.depositAmount,
          expectedDepositPercent: quote.depositPercent,
          expectedDiscountAmount: quote.discountAmount,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 409 && data?.code === "QUOTE_CHANGED") {
        const nextQuote = data.quote;
        if (
          nextQuote &&
          [
            nextQuote.subtotal,
            nextQuote.discountAmount,
            nextQuote.total,
            nextQuote.depositAmount,
            nextQuote.balanceAmount,
            nextQuote.depositPercent,
          ].every((value) => Number.isFinite(value))
        ) {
          setAuthoritativeQuote({
            subtotal: Number(nextQuote.subtotal),
            discountAmount: Number(nextQuote.discountAmount),
            total: Number(nextQuote.total),
            depositAmount: Number(nextQuote.depositAmount),
            balanceAmount: Number(nextQuote.balanceAmount),
            depositPercent: Number(nextQuote.depositPercent),
          });
        }
        setDiscount(freshDiscount);
        setDiscountError("");
        setError(
          "Your quote changed while you were reviewing it. Please review the updated totals and submit again."
        );
        return;
      }
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not create booking"
        );
      }
      router.push(`/book/pay/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <ol className="flex items-center gap-1 sm:gap-2">
        {STEPS.map((label, i) => {
          const active = i === step;
          const done = i < step;
          return (
            <li key={label} className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
              <button
                type="button"
                disabled={!done}
                onClick={() => done && setStep(i)}
                className={`flex w-full items-center gap-2 border px-2 py-2 sm:px-3 ${
                  active
                    ? "border-[#E5A93C]/70 bg-[#E5A93C]/10"
                    : done
                      ? "border-white/20 bg-white/[0.03]"
                      : "border-white/8 bg-transparent"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center text-[10px] ${
                    active || done
                      ? "bg-[#E5A93C] text-black"
                      : "bg-white/10 text-[#8E8E93]"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span
                  className={`truncate text-[9px] tracking-[0.18em] uppercase sm:text-[10px] ${
                    active ? "text-[#E5A93C]" : done ? "text-white" : "text-[#8E8E93]"
                  }`}
                >
                  {label}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <span className="hidden h-px w-3 shrink-0 bg-white/15 sm:block" />
              )}
            </li>
          );
        })}
      </ol>

      {authed === false && (
        <p className="border border-[#E5A93C]/25 bg-[#E5A93C]/[0.07] px-4 py-3 text-sm text-[#E5A93C]">
          Sign in to finish booking.{" "}
          <Link
            href={`/login?next=${encodeURIComponent(bookPath)}`}
            className="underline underline-offset-2"
          >
            Sign in
          </Link>{" "}
          or{" "}
          <Link
            href={`/register?next=${encodeURIComponent(bookPath)}`}
            className="underline underline-offset-2"
          >
            create an account
          </Link>
          .
        </p>
      )}

      {depositSettingsStatus === "error" && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <span>
            Deposit settings could not be loaded. Review and booking are
            unavailable until they load successfully.
          </span>
          <button
            type="button"
            onClick={() => void loadDepositSettings()}
            className="border border-red-300/40 px-4 py-2 text-[10px] tracking-[0.18em] uppercase text-red-100 transition hover:border-red-200"
          >
            Retry
          </button>
        </div>
      )}

      <div className="border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5 sm:p-7">
        {step === 0 && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,280px)_1fr] lg:items-start">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
                Step 1
              </p>
              <h2 className="mt-1 font-display text-2xl font-light text-white">
                Choose a date
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#8E8E93]">
                Gold days already have a paid deposit. Incomplete checkouts do
                not block a date.
              </p>

              <div className="mt-6 max-w-[280px] border border-white/10 bg-black/50 p-3">
                <div className="mb-2 flex items-center justify-between px-1">
                  <button
                    type="button"
                    aria-label="Previous month"
                    className="px-2 py-1 text-xs text-[#8E8E93] transition hover:text-white"
                    onClick={() =>
                      setCursor((c) => {
                        const d = new Date(c.year, c.month - 1, 1);
                        return { year: d.getFullYear(), month: d.getMonth() };
                      })
                    }
                  >
                    ‹
                  </button>
                  <p className="font-display text-sm tracking-wide text-white">
                    {new Date(cursor.year, cursor.month).toLocaleString("en", {
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <button
                    type="button"
                    aria-label="Next month"
                    className="px-2 py-1 text-xs text-[#8E8E93] transition hover:text-white"
                    onClick={() =>
                      setCursor((c) => {
                        const d = new Date(c.year, c.month + 1, 1);
                        return { year: d.getFullYear(), month: d.getMonth() };
                      })
                    }
                  >
                    ›
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-0.5 text-center text-[9px] tracking-[0.12em] uppercase text-[#8E8E93]">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <div key={`${d}-${i}`} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-0.5">
                  {cells.map((day, idx) => {
                    if (!day) return <div key={`e-${idx}`} className="h-8" />;
                    const date = ymd(cursor.year, cursor.month, day);
                    const isReserved = reserved.includes(date);
                    const isTentative = tentative.includes(date);
                    const isBlocked = blocked.includes(date) || date < todayStr;
                    const unavailable = isReserved || isBlocked;
                    const selected = eventDate === date;
                    return (
                      <button
                        key={date}
                        type="button"
                        disabled={unavailable}
                        title={
                          isReserved
                            ? "Already reserved"
                            : isBlocked
                              ? "Unavailable"
                              : isTentative
                                ? "Tentative — subject to confirmation"
                              : undefined
                        }
                        onClick={() => {
                          setEventDate(date);
                          setAuthoritativeQuote(null);
                          setDiscountCode("");
                          setDiscount(null);
                          setDiscountError("");
                          setDiscountLoading(true);
                        }}
                        className={`relative flex h-8 items-center justify-center text-xs transition ${
                          selected
                            ? "bg-[#E5A93C] text-black"
                            : isReserved
                              ? "cursor-not-allowed bg-[#E5A93C]/20 text-[#E5A93C]"
                              : isBlocked
                                ? "cursor-not-allowed text-white/20 line-through"
                                : isTentative
                                  ? "border border-sky-400/50 bg-sky-400/10 text-sky-200 hover:bg-sky-400/20"
                                : "text-white/85 hover:bg-white/10"
                        }`}
                      >
                        {day}
                        {isReserved && (
                          <span
                            aria-hidden
                            className="absolute bottom-0.5 left-1/2 h-0.5 w-0.5 -translate-x-1/2 rounded-full bg-[#E5A93C]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] tracking-[0.14em] uppercase text-[#8E8E93]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-[#E5A93C]/35" />
                  Reserved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-white/10 line-through" />
                  Closed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 border border-sky-400/60 bg-sky-400/10" />
                  Tentative
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-[#E5A93C]" />
                  Selected
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-white/10 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                  Selected date
                </p>
                <p className="mt-2 font-display text-3xl font-light text-white">
                  {eventDate ? formatDisplayDate(eventDate) : "—"}
                </p>
                {eventDate && tentative.includes(eventDate) && (
                  <p
                    role="status"
                    className="mt-3 border border-sky-400/30 bg-sky-400/10 px-3 py-2 text-sm text-sky-100"
                  >
                    This date is held tentatively and is subject to confirmation.
                  </p>
                )}
                {!eventDate && (
                  <p className="mt-3 max-w-sm text-sm text-[#8E8E93]">
                    Tap an available day on the calendar to lock your wedding date.
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={!eventDate}
                onClick={() => setStep(1)}
                className={`${btnGold} self-start`}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
                Step 2
              </p>
              <h2 className="mt-1 font-display text-2xl font-light">
                Package & add-ons
              </h2>
              <p className="mt-1 text-sm text-[#8E8E93]">
                {formatDisplayDate(eventDate)}
              </p>
            </div>

            <div className="space-y-8">
              {packageGroups.map((group) => (
                <section key={group.category} className="space-y-3">
                  <div className="flex items-end justify-between gap-3 border-b border-white/10 pb-2">
                    <div>
                      <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
                        {group.category}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-light text-white">
                        {group.category} packages
                      </h3>
                    </div>
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#8E8E93]">
                      {group.items.length} option
                      {group.items.length === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((pkg) => {
                      const active = packageId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => {
                            setPackageId(pkg.id);
                            setAuthoritativeQuote(null);
                            setAddons([]);
                            setSelectedAddons([]);
                            setDiscountCode("");
                            setDiscount(null);
                            setDiscountError("");
                            setDiscountLoading(true);
                          }}
                          className={`relative border px-4 py-4 text-left transition ${
                            active
                              ? "border-[#E5A93C] bg-[#E5A93C]/10"
                              : "border-white/10 hover:border-white/25"
                          }`}
                        >
                          {active && (
                            <span className="absolute right-3 top-3 text-[9px] tracking-[0.16em] uppercase text-[#E5A93C]">
                              Selected
                            </span>
                          )}
                          <p className="font-display text-lg text-white">{pkg.name}</p>
                          {pkg.subtitle && (
                            <p className="mt-0.5 text-xs text-[#8E8E93]">
                              {pkg.subtitle}
                            </p>
                          )}
                          <p className="mt-3 text-sm text-[#E5A93C]">
                            {formatLKR(pkg.price)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            {addons.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
                  Add-ons
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {addons.map((addon) => {
                    const on = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`flex cursor-pointer items-center justify-between gap-3 border px-3 py-3 text-sm transition ${
                          on
                            ? "border-[#E5A93C]/50 bg-[#E5A93C]/10"
                            : "border-white/10"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => toggleAddon(addon.id)}
                            className="accent-[#E5A93C]"
                          />
                          {addon.name}
                        </span>
                        <span className="shrink-0 text-[#E5A93C]">
                          {formatLKR(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <p className="text-sm text-[#8E8E93]">
                Total{" "}
                <span className="text-white">{formatLKR(total)}</span>
                <span className="mx-2 text-white/20">·</span>
                Deposit{" "}
                <span className="text-[#E5A93C]">
                  {deposit === null
                    ? depositSettingsStatus === "loading"
                      ? "Loading…"
                      : "Unavailable"
                    : formatLKR(deposit)}
                </span>
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setStep(0)} className={btnGhost}>
                  Back
                </button>
                <button
                  type="button"
                  disabled={!packageId}
                  onClick={() => setStep(2)}
                  className={btnGold}
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mx-auto max-w-2xl space-y-6">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
                Step 3
              </p>
              <h2 className="mt-1 font-display text-2xl font-light">
                Customer & event details
              </h2>
              <p className="mt-1 text-sm text-[#8E8E93]">
                These details appear on the order for our team.
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
                Customer
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-2 sm:col-span-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Full name
                  </span>
                  <input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your name"
                    className={fieldClass}
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Mobile number
                  </span>
                  <input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="07X XXX XXXX"
                    className={fieldClass}
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Email
                  </span>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@email.com"
                    className={fieldClass}
                    required
                  />
                </label>
              </div>
            </div>

            <div className="space-y-4 border-t border-white/10 pt-5">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
                Event location
              </p>
              <label className="block space-y-2">
                <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                  Venue / address
                </span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Hotel / temple / home address"
                  className={fieldClass}
                  required
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    City
                  </span>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Colombo"
                    className={fieldClass}
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Province
                  </span>
                  <input
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="Western"
                    className={fieldClass}
                    required
                  />
                </label>
              </div>
              <label className="block space-y-2">
                <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                  Notes
                </span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Timeline, special requests…"
                  className={fieldClass}
                />
              </label>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setStep(1)} className={btnGhost}>
                Back
              </button>
              <button
                type="button"
                disabled={
                  depositSettingsStatus !== "ready" ||
                  depositPercent === null ||
                  !contactName.trim() ||
                  !contactPhone.trim() ||
                  !contactEmail.trim() ||
                  !location.trim() ||
                  !city.trim() ||
                  !province.trim()
                }
                onClick={() => setStep(3)}
                className={btnGold}
              >
                Review
              </button>
            </div>
          </div>
        )}

        {step === 3 &&
          depositSettingsStatus === "ready" &&
          depositPercent !== null &&
          deposit !== null &&
          balance !== null && (
          <div className="mx-auto max-w-lg space-y-5">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
                Step 4
              </p>
              <h2 className="mt-1 font-display text-2xl font-light">Review</h2>
              <p className="mt-2 text-sm text-[#8E8E93]">
                To confirm this booking request, pay a{" "}
                <span className="text-[#E5A93C]">
                  {displayedDepositPercent}% advance deposit
                </span>{" "}
                now.
                The remaining balance is due after photographer approval.
              </p>
              {tentative.includes(eventDate) && (
                <p className="mt-3 border border-sky-400/30 bg-sky-400/10 px-3 py-2 text-sm text-sky-100">
                  This date is held tentatively and is subject to confirmation.
                </p>
              )}
            </div>
            <dl className="divide-y divide-white/10 border border-white/10">
              {[
                ["Date", formatDisplayDate(eventDate)],
                ["Package", selectedPackage?.name || "—"],
                [
                  "Add-ons",
                  selectedAddons.length
                    ? addons
                        .filter((a) => selectedAddons.includes(a.id))
                        .map((a) => a.name)
                        .join(", ")
                    : "None",
                ],
                ["Customer", contactName],
                ["Mobile", contactPhone],
                ["Email", contactEmail],
                ["Venue", location],
                ["City", city],
                ["Province", province],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 px-4 py-3 text-sm"
                >
                  <dt className="text-[#8E8E93]">{label}</dt>
                  <dd className="text-right text-white">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="border border-white/10 p-4">
              <label className="block">
                <span className="mb-2 block text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                  Discount code (optional)
                </span>
                <div className="flex gap-2">
                  <input
                    value={discountCode}
                    onChange={(e) => {
                      const nextCode = e.target.value.toUpperCase();
                      discountRequestId.current += 1;
                      setAuthoritativeQuote(null);
                      setDiscountCode(nextCode);
                      setDiscount(null);
                      setDiscountError("");
                      setDiscountLoading(
                        !nextCode.trim() && Boolean(packageId && eventDate)
                      );
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void applyDiscountCode();
                      }
                    }}
                    placeholder="Enter code"
                    className={fieldClass}
                  />
                  <button
                    type="button"
                    onClick={() => void applyDiscountCode()}
                    disabled={discountLoading || !discountCode.trim()}
                    className={btnGhost}
                  >
                    {discountLoading ? "Checking…" : "Apply"}
                  </button>
                </div>
              </label>
              {discount && (
                <p className="mt-2 text-sm text-[#E5A93C]">
                  {discount.name} applied
                  {!discount.code ? " automatically" : ""}.
                </p>
              )}
              {discountError && (
                <p className="mt-2 text-sm text-red-300">{discountError}</p>
              )}
            </div>

            <div className="space-y-2 border border-[#E5A93C]/35 bg-[#E5A93C]/10 p-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#8E8E93]">Package</span>
                <span className="text-white">
                  {formatLKR(selectedPackage?.price || 0)}
                </span>
              </div>
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#8E8E93]">Add-ons</span>
                <span className="text-white">{formatLKR(addonTotal)}</span>
              </div>
              {quote && quote.discountAmount > 0 && (
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-[#E5A93C]">
                    Discount{discount?.name ? ` · ${discount.name}` : ""}
                  </span>
                  <span className="text-[#E5A93C]">
                    − {formatLKR(quote.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4 border-t border-[#E5A93C]/25 pt-2 text-sm">
                <span className="text-[#8E8E93]">Total</span>
                <span className="text-white">{formatLKR(total)}</span>
              </div>
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#8E8E93]">
                  Advance deposit ({displayedDepositPercent}%)
                </span>
                <span className="font-medium text-[#E5A93C]">
                  {formatLKR(deposit)}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#E5A93C]/25 pt-2 text-sm">
                <span className="text-[#8E8E93]">Remaining after deposit</span>
                <span className="text-white">
                  {formatLKR(balance)}
                </span>
              </div>
            </div>

            {error && (
              <p className="border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(2)} className={btnGhost}>
                Back
              </button>
              <button
                type="button"
                disabled={
                  loading ||
                  discountLoading ||
                  depositSettingsStatus !== "ready" ||
                  !discountCodeReady
                }
                onClick={submitBooking}
                className={btnGold}
              >
                {loading ? "Creating…" : `Pay ${formatLKR(deposit)} deposit`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
