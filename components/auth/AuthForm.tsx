"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

type Mode = "login" | "register";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        const customerRes = await fetch("/api/auth/customer/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (customerRes.ok) {
          const dest =
            next.startsWith("/") && !next.startsWith("/admin") ? next : "/";
          router.push(dest);
          router.refresh();
          return;
        }

        const adminRes = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (adminRes.ok) {
          const dest =
            next.startsWith("/admin") && !next.startsWith("/admin/login")
              ? next
              : "/admin";
          router.push(dest);
          router.refresh();
          return;
        }

        const customerData = await customerRes.json().catch(() => null);
        throw new Error(
          (customerData &&
            typeof customerData.error === "string" &&
            customerData.error) ||
            "Invalid credentials"
        );
      }

      const res = await fetch("/api/auth/customer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, phone }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Request failed"
        );
      }
      router.push(
        next.startsWith("/") && !next.startsWith("/admin") ? next : "/"
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-md space-y-5">
      {mode === "register" && (
        <>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              Full name
            </span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              Phone
            </span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]"
            />
          </label>
        </>
      )}

      <label className="block space-y-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
          Email
        </span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
          Password
        </span>
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]"
        />
      </label>

      {error && (
        <p className="border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#E5A93C] px-4 py-3 text-[11px] tracking-[0.2em] uppercase text-black transition hover:bg-[#f0bf5f] disabled:opacity-60"
      >
        {loading
          ? "Please wait…"
          : mode === "login"
            ? "Sign in"
            : "Create account"}
      </button>

      <p className="text-center text-sm text-[#8E8E93]">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/register" className="text-[#E5A93C] hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already registered?{" "}
            <Link href="/login" className="text-[#E5A93C] hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
