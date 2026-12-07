"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Fields = Record<string, string>;
type Purpose = "deposit" | "balance";

export default function PayHereCheckout({
  bookingId,
  purpose = "deposit",
}: {
  bookingId: number;
  purpose?: Purpose;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const started = useRef(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Fields | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/payments/payhere/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ booking_id: bookingId, purpose }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(
            (data && typeof data.error === "string" && data.error) ||
              "Could not start payment"
          );
        }
        if (!cancelled) {
          setCheckoutUrl(data.checkout_url);
          setFields(data.fields);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Payment failed");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bookingId, purpose]);

  useEffect(() => {
    if (fields && checkoutUrl && formRef.current) {
      formRef.current.submit();
    }
  }, [fields, checkoutUrl]);

  if (loading) {
    return (
      <p className="text-[#8E8E93]">
        Preparing PayHere {purpose === "balance" ? "balance" : "deposit"}{" "}
        checkout…
      </p>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
        <Link
          href={
            purpose === "balance"
              ? `/account/bookings/${bookingId}`
              : "/account"
          }
          className="text-[#E5A93C] underline"
        >
          Back
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-[#8E8E93]">Redirecting to PayHere sandbox…</p>
      {fields && (
        <form ref={formRef} method="POST" action={checkoutUrl}>
          {Object.entries(fields).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
          <noscript>
            <button type="submit" className="bg-[#E5A93C] px-4 py-2 text-black">
              Continue to PayHere
            </button>
          </noscript>
        </form>
      )}
    </div>
  );
}
