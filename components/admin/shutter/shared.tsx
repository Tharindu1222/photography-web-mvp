"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Parse a JSON response, throwing a readable Error when it is not ok. */
export async function apiJson<T = unknown>(
  input: string,
  init: RequestInit | undefined,
  fallback: string
): Promise<T> {
  const res = await fetch(input, init);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      (data && typeof data.error === "string" && data.error) ||
        fallback + " (" + res.status + ")."
    );
  }
  return data as T;
}

export const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const inputClass =
  "w-full border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm outline-none focus:border-[#E5A93C]";
export const labelClass =
  "mb-2 block text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]";
export const primaryBtn =
  "border border-[#E5A93C]/60 px-6 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C] transition hover:bg-[#E5A93C]/10 disabled:opacity-40";
export const ghostBtn =
  "border border-white/15 px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:text-white";

export type FlashMessage = { key: string; text: string; error: boolean };

/**
 * Status message state. Success messages auto-hide after 3s (previous timer is
 * cleared first); errors persist until the next message.
 */
export function useFlash() {
  const [message, setMessage] = useState<FlashMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const flash = useCallback((text: string, error = false, key = "") => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setMessage({ key, text, error });
    if (!error) {
      timer.current = setTimeout(() => {
        setMessage(null);
        timer.current = null;
      }, 3000);
    }
  }, []);

  return { message, flash };
}

export function FlashText({
  message,
  className = "",
}: {
  message: FlashMessage | null;
  className?: string;
}) {
  if (!message) return null;
  return message.error ? (
    <p role="alert" className={"text-sm text-red-400 " + className}>
      {message.text}
    </p>
  ) : (
    <p role="status" className={"text-sm text-[#E5A93C] " + className}>
      {message.text}
    </p>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-4 border border-red-400/30 bg-red-400/5 px-4 py-3 text-sm text-red-400"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="border border-red-400/40 px-3 py-1 text-[10px] tracking-[0.2em] uppercase transition hover:bg-red-400/10"
      >
        Retry
      </button>
    </div>
  );
}
