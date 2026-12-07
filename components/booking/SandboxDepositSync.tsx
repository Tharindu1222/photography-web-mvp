"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Purpose = "deposit" | "balance";

export default function SandboxDepositSync({
  bookingId,
  needsSync,
  purpose = "deposit",
}: {
  bookingId: number;
  needsSync: boolean;
  purpose?: Purpose;
}) {
  const router = useRouter();
  const ran = useRef(false);
  const label = purpose === "balance" ? "balance payment" : "deposit";
  const [message, setMessage] = useState(
    needsSync ? `Confirming sandbox ${label}…` : ""
  );

  useEffect(() => {
    if (!needsSync || ran.current) return;
    ran.current = true;

    (async () => {
      try {
        const res = await fetch("/api/payments/payhere/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ booking_id: bookingId, purpose }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setMessage(
            (data && typeof data.error === "string" && data.error) ||
              `Could not confirm ${label} yet.`
          );
          return;
        }
        setMessage(
          purpose === "balance"
            ? "Balance payment confirmed. Loading your order…"
            : "Deposit confirmed. Loading your order…"
        );
        router.refresh();
      } catch {
        setMessage(`Could not confirm ${label} yet. Refresh in a moment.`);
      }
    })();
  }, [bookingId, needsSync, purpose, router, label]);

  if (!needsSync && !message) return null;

  return (
    <p className="border border-[#E5A93C]/30 bg-[#E5A93C]/10 px-4 py-3 text-sm text-[#E5A93C]">
      {message}
    </p>
  );
}
