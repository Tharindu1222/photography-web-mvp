"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
};

export default function MyDetailsForm({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [name, setName] = useState(customer.name || "");
  const [email, setEmail] = useState(customer.email || "");
  const [phone, setPhone] = useState(customer.phone || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword) {
        setStatus({ ok: false, text: "Enter your current password to change it." });
        return;
      }
      if (newPassword.length < 8) {
        setStatus({ ok: false, text: "New password must be at least 8 characters." });
        return;
      }
      if (newPassword !== confirmPassword) {
        setStatus({ ok: false, text: "New password and confirmation do not match." });
        return;
      }
    }

    setSaving(true);
    try {
      const body: Record<string, string> = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      };
      if (newPassword) {
        body.current_password = currentPassword;
        body.new_password = newPassword;
      }

      const res = await fetch("/api/auth/customer/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const issues = Array.isArray(data?.issues)
          ? data.issues
              .map((i: { path?: string; message?: string }) =>
                [i.path, i.message].filter(Boolean).join(": ")
              )
              .filter(Boolean)
              .join(" · ")
          : "";
        throw new Error(
          issues ||
            (data && typeof data.error === "string" && data.error) ||
            "Update failed"
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatus({ ok: true, text: "Details saved." });
      router.refresh();
    } catch (err) {
      setStatus({
        ok: false,
        text: err instanceof Error ? err.message : "Update failed",
      });
    } finally {
      setSaving(false);
    }
  }

  const fieldClass =
    "w-full border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#E5A93C]";

  return (
    <form onSubmit={onSave} className="space-y-8">
      <section className="space-y-4 border border-white/10 p-6">
        <h2 className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
          Profile
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2 sm:col-span-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              Name
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              autoComplete="name"
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              Mobile
            </span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              minLength={7}
              autoComplete="tel"
              className={fieldClass}
            />
          </label>
        </div>
      </section>

      <section className="space-y-4 border border-white/10 p-6">
        <div>
          <h2 className="text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
            Password
          </h2>
          <p className="mt-2 text-sm text-[#8E8E93]">
            Leave blank to keep your current password.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2 sm:col-span-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              Current password
            </span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              New password
            </span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              Confirm new password
            </span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              className={fieldClass}
            />
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save details"}
        </button>
        {status && (
          <p
            className={`text-sm ${
              status.ok ? "text-emerald-300" : "text-red-300"
            }`}
          >
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}
