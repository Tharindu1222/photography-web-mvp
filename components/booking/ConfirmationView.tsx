"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

function niceDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-LK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export type ConfirmationViewProps = {
  title: string;
  copy: string;
  orderId: number;
  packageName: string;
  eventDate: string;
  total: number;
  paid: number;
  remaining: number;
  statusNote: string;
  statusTone: "gold" | "green" | "muted";
  primaryHref: string;
  primaryLabel: string;
  syncSlot?: ReactNode;
};

export default function ConfirmationView({
  title,
  copy,
  orderId,
  packageName,
  eventDate,
  total,
  paid,
  remaining,
  statusNote,
  statusTone,
  primaryHref,
  primaryLabel,
  syncSlot,
}: ConfirmationViewProps) {
  const reduce = useReducedMotion();
  const fade = reduce
    ? { initial: false, animate: { opacity: 1 } }
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 } };

  const toneClass =
    statusTone === "green"
      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
      : statusTone === "gold"
        ? "border-[#E5A93C]/40 bg-[#E5A93C]/10 text-[#E5A93C]"
        : "border-white/15 bg-white/[0.03] text-[#8E8E93]";

  const paidPct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

  return (
    <div className="relative overflow-hidden bg-black text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[18rem] bg-[radial-gradient(ellipse_at_top,rgba(229,169,60,0.14),transparent_60%)]"
      />

      <div className="relative mx-auto w-full max-w-3xl px-6 pb-16 pt-28 lg:px-8 lg:pb-20 lg:pt-32">
        <motion.div
          {...fade}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <p className="text-[11px] tracking-[0.28em] uppercase text-[#E5A93C]">
            Confirmation
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,5.5vw,3.25rem)] font-light leading-[1.02] text-white">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#B8B8BC] sm:text-base">
            {copy}
          </p>
        </motion.div>

        {syncSlot ? <div className="mt-4">{syncSlot}</div> : null}

        <motion.div
          {...fade}
          transition={{
            duration: 0.45,
            delay: reduce ? 0 : 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-6 overflow-hidden border border-white/10 bg-gradient-to-b from-white/[0.045] to-transparent"
        >
          <div className="border-b border-white/10 px-6 py-5 sm:px-8 sm:py-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#8E8E93]">
                  Order #{orderId}
                </p>
                <p className="mt-2 font-display text-3xl font-light text-white sm:text-4xl">
                  {packageName}
                </p>
              </div>
              <div className={`border px-3 py-2 text-xs ${toneClass}`}>
                {statusNote}
              </div>
            </div>
            {eventDate ? (
              <>
                <p className="mt-5 text-sm text-[#8E8E93]">Shoot date</p>
                <p className="mt-1 font-display text-xl text-[#E5A93C] sm:text-2xl">
                  {niceDate(eventDate)}
                </p>
              </>
            ) : null}
          </div>

          <div className="px-6 py-6 sm:px-8 sm:py-8">
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
              Payment summary
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="border border-white/10 bg-black/35 px-4 py-4">
                <p className="text-xs text-[#8E8E93]">Package total</p>
                <p className="mt-2 text-xl text-white">{formatLKR(total)}</p>
              </div>
              <div className="border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-4 py-4">
                <p className="text-xs text-[#E5A93C]/80">Paid so far</p>
                <p className="mt-2 text-xl text-[#E5A93C]">{formatLKR(paid)}</p>
              </div>
              <div className="border border-white/10 bg-black/35 px-4 py-4">
                <p className="text-xs text-[#8E8E93]">Still to pay</p>
                <p className="mt-2 text-xl text-white">{formatLKR(remaining)}</p>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs text-[#8E8E93]">
                <span>Paid progress</span>
                <span className="tabular-nums text-[#E5A93C]">{paidPct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-[#E5A93C]"
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${paidPct}%` }}
                  transition={{ duration: 0.8, delay: reduce ? 0 : 0.25, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          {...fade}
          transition={{
            duration: 0.55,
            delay: reduce ? 0 : 0.22,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
        >
          <Link
            href={primaryHref}
            className="inline-flex items-center justify-center bg-[#E5A93C] px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase text-black transition hover:bg-[#f0c06a]"
          >
            {primaryLabel}
          </Link>
          <Link
            href="/account/bookings"
            className="inline-flex items-center justify-center border border-white/20 px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase text-white transition hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
          >
            My bookings
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:text-white"
          >
            Back home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
