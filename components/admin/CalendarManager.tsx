"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Block = {
  id: number;
  block_date: string;
  reason: string;
  block_type: "blocked" | "tentative";
};

type DayBooking = {
  id: number;
  status: string;
  event_date: string;
  event_location: string;
  event_city?: string;
  event_province?: string;
  event_notes?: string;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  package_name?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  total_amount: number;
  deposit_amount: number;
};

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

function ymd(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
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

export default function CalendarManager() {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [reserved, setReserved] = useState<string[]>([]);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [tentative, setTentative] = useState<string[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [reason, setReason] = useState("");
  const [blockType, setBlockType] = useState<"blocked" | "tentative">("blocked");
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState("");
  const [dayBookings, setDayBookings] = useState<DayBooking[]>([]);
  const [dayLoading, setDayLoading] = useState(false);
  const [dayError, setDayError] = useState("");

  const load = useCallback(async () => {
    const from = ymd(cursor.year, cursor.month, 1);
    const to = ymd(
      cursor.year,
      cursor.month,
      new Date(cursor.year, cursor.month + 1, 0).getDate()
    );
    const [availRes, blockRes] = await Promise.all([
      fetch(`/api/availability?from=${from}&to=${to}`),
      fetch(`/api/admin/availability-blocks?from=${from}&to=${to}`),
    ]);
    const avail = await availRes.json().catch(() => null);
    const blockData = await blockRes.json().catch(() => null);
    if (availRes.ok) {
      setUnavailable(Array.isArray(avail?.unavailable) ? avail.unavailable : []);
      setReserved(Array.isArray(avail?.reserved) ? avail.reserved : []);
      setTentative(Array.isArray(avail?.tentative) ? avail.tentative : []);
    }
    if (blockRes.ok && Array.isArray(blockData)) setBlocks(blockData);
  }, [cursor.month, cursor.year]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const loadDay = useCallback(async (date: string) => {
    if (!date) {
      setDayBookings([]);
      setDayError("");
      return;
    }
    setDayLoading(true);
    setDayError("");
    try {
      const res = await fetch(
        `/api/admin/bookings?event_date=${encodeURIComponent(date)}`
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not load shoot details"
        );
      }
      setDayBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setDayBookings([]);
      setDayError(err instanceof Error ? err.message : "Load failed");
    } finally {
      setDayLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!selected) {
      setDayBookings([]);
      setDayError("");
      return;
    }
    loadDay(selected);
  }, [selected, loadDay]);

  async function addBlock() {
    if (!selected) return;
    setStatus("");
    const res = await fetch("/api/admin/availability-blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: selected,
        reason,
        block_type: blockType,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setStatus(
        (data && typeof data.error === "string" && data.error) || "Failed"
      );
      return;
    }
    setReason("");
    setStatus(blockType === "blocked" ? "Date blocked" : "Date held tentatively");
    await load();
  }

  async function removeBlock(id: number) {
    const res = await fetch(`/api/admin/availability-blocks/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setStatus(
        (data && typeof data.error === "string" && data.error) || "Delete failed"
      );
      return;
    }
    await load();
  }

  const cells = monthMatrix(cursor.year, cursor.month);
  const selectedBlock = blocks.find((b) => b.block_date === selected);
  const isSelectedReserved = selected ? reserved.includes(selected) : false;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="text-sm text-[#8E8E93]"
          onClick={() =>
            setCursor((c) => {
              const d = new Date(c.year, c.month - 1, 1);
              return { year: d.getFullYear(), month: d.getMonth() };
            })
          }
        >
          ← Prev
        </button>
        <p className="font-display text-xl">
          {new Date(cursor.year, cursor.month).toLocaleString("en", {
            month: "long",
            year: "numeric",
          })}
        </p>
        <button
          type="button"
          className="text-sm text-[#8E8E93]"
          onClick={() =>
            setCursor((c) => {
              const d = new Date(c.year, c.month + 1, 1);
              return { year: d.getFullYear(), month: d.getMonth() };
            })
          }
        >
          Next →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`} />;
          const date = ymd(cursor.year, cursor.month, day);
          const isReserved = reserved.includes(date);
          const isTentative = tentative.includes(date);
          const unavailableDay = unavailable.includes(date);
          const selectedDay = selected === date;
          return (
            <button
              key={date}
              type="button"
              title={
                isReserved
                  ? "Booked shoot — click for details"
                  : isTentative
                    ? "Tentative hold"
                  : unavailableDay
                    ? "Blocked"
                    : "Select date"
              }
              onClick={() => setSelected(date)}
              className={`relative aspect-square border text-sm ${
                selectedDay
                  ? "border-[#E5A93C] bg-[#E5A93C] text-black"
                  : isReserved
                    ? "border-[#E5A93C]/70 bg-[#E5A93C]/25 text-[#E5A93C]"
                    : isTentative
                      ? "border-sky-400/60 bg-sky-400/10 text-sky-200"
                    : unavailableDay
                      ? "border-red-500/40 text-red-200"
                      : "border-white/10 text-white"
              }`}
            >
              {day}
              {isReserved && (
                <span
                  aria-hidden
                  className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#E5A93C]"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 border border-white/10 p-4">
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
            Shoot details
          </p>
          <p className="text-sm text-[#8E8E93]">
            Selected date: {selected || "none"}
          </p>

          {!selected ? (
            <p className="text-sm text-[#8E8E93]">
              Click a booked date (gold) to see the shoot.
            </p>
          ) : dayLoading ? (
            <p className="text-sm text-[#8E8E93]">Loading…</p>
          ) : dayError ? (
            <p className="text-sm text-red-300">{dayError}</p>
          ) : dayBookings.length > 0 ? (
            <ul className="space-y-3">
              {dayBookings.map((b) => {
                const location = [
                  b.event_location,
                  b.event_city,
                  b.event_province,
                ]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <li
                    key={b.id}
                    className="space-y-2 border border-white/10 bg-white/[0.02] px-4 py-3 text-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E8E93]">
                          Order #{b.id} · {b.status.replaceAll("_", " ")}
                        </p>
                        <p className="mt-1 font-display text-xl text-white">
                          {b.package_name}
                        </p>
                      </div>
                      <Link
                        href={`/admin/bookings?status=${encodeURIComponent(b.status)}&highlight=${b.id}`}
                        className="relative z-10 text-[10px] tracking-[0.16em] uppercase text-[#E5A93C] hover:underline"
                      >
                        Open booking
                      </Link>
                    </div>
                    <div className="space-y-1 text-[#8E8E93]">
                      <p>
                        <span className="text-white/70">Client:</span>{" "}
                        {b.contact_name || b.customer_name || "—"}
                      </p>
                      <p>
                        <span className="text-white/70">Phone:</span>{" "}
                        {b.contact_phone || b.customer_phone || "—"}
                      </p>
                      <p>
                        <span className="text-white/70">Email:</span>{" "}
                        {b.contact_email || b.customer_email || "—"}
                      </p>
                      <p>
                        <span className="text-white/70">Venue:</span>{" "}
                        {location || "—"}
                      </p>
                      {b.event_notes ? (
                        <p>
                          <span className="text-white/70">Notes:</span>{" "}
                          {b.event_notes}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-4 border-t border-white/10 pt-2 text-[#8E8E93]">
                      <span>Package {formatLKR(Number(b.total_amount))}</span>
                      <span className="text-[#E5A93C]">
                        Advance {formatLKR(Number(b.deposit_amount))}
                      </span>
                      <span>
                        Remaining{" "}
                        {formatLKR(
                          Math.max(
                            0,
                            Number(b.total_amount) - Number(b.deposit_amount)
                          )
                        )}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="space-y-2 text-sm text-[#8E8E93]">
              <p>No booking on this date.</p>
              {selectedBlock && (
                <p>
                  {selectedBlock.block_type === "tentative"
                    ? "Tentative hold"
                    : "Manual block"}
                  {selectedBlock.reason ? `: ${selectedBlock.reason}` : ""}.
                </p>
              )}
              {isSelectedReserved && (
                <p className="text-[#E5A93C]">
                  Date is marked reserved — refresh if details are missing.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3 border border-white/10 p-4">
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
            Manual block
          </p>
          <p className="text-sm text-[#8E8E93]">
            Selected date: {selected || "none"}
          </p>
          <div className="flex gap-2" role="group" aria-label="Availability type">
            {(["blocked", "tentative"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setBlockType(type)}
                className={`border px-3 py-2 text-[10px] tracking-[0.15em] uppercase ${
                  blockType === type
                    ? "border-[#E5A93C] bg-[#E5A93C]/10 text-[#E5A93C]"
                    : "border-white/15 text-[#8E8E93]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (optional)"
            className="w-full border border-white/15 bg-black px-3 py-2 text-sm outline-none focus:border-[#E5A93C]"
          />
          <button
            type="button"
            disabled={!selected || isSelectedReserved}
            onClick={addBlock}
            className="bg-[#E5A93C] px-4 py-2 text-[10px] tracking-[0.15em] uppercase text-black disabled:opacity-40"
          >
            {blockType === "blocked" ? "Block date" : "Hold tentatively"}
          </button>
          {isSelectedReserved && (
            <p className="text-xs text-[#8E8E93]">
              Booked dates cannot be manually blocked.
            </p>
          )}
          {status && <p className="text-sm text-[#8E8E93]">{status}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
          Availability holds this month
        </p>
        {blocks.length === 0 ? (
          <p className="text-sm text-[#8E8E93]">None</p>
        ) : (
          blocks.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between border border-white/10 px-3 py-2 text-sm"
            >
              <span>
                <span
                  className={
                    b.block_type === "tentative"
                      ? "text-sky-200"
                      : "text-red-200"
                  }
                >
                  {b.block_type === "tentative" ? "Tentative" : "Blocked"}
                </span>
                {" · "}
                {b.block_date}
                {b.reason ? ` — ${b.reason}` : ""}
              </span>
              <button
                type="button"
                onClick={() => removeBlock(b.id)}
                className="text-[10px] tracking-[0.15em] uppercase text-[#8E8E93] hover:text-[#E5A93C]"
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
