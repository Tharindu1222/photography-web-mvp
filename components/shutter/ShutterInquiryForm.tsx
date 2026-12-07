"use client";

import { FormEvent, useState } from "react";
import { ArrowIcon } from "@/components/home/AnimatedButton";

const SHOOT_TYPES = ["Portraits", "Events", "Brand"] as const;
type ShootType = (typeof SHOOT_TYPES)[number];

type Status = "idle" | "loading" | "ok" | "error";
type Errors = Partial<Record<"name" | "email" | "shootType" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LABEL = "font-body text-[11px] uppercase tracking-[0.3em] text-white/70";

/**
 * Shutter Vibes enquiry form. Stored through the existing inquiries API:
 * the shoot type travels as the package tag, and the preferred date is appended to the message.
 */
export default function ShutterInquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [sentShoot, setSentShoot] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);

    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const shootType = String(form.get("shootType") ?? "");
    const date = String(form.get("shootDate") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const website = String(form.get("website") ?? "");

    const next: Errors = {};
    if (name.length < 2) next.name = "Please enter at least 2 characters.";
    if (!EMAIL_RE.test(email)) next.email = "Please enter a valid email address.";
    if (!SHOOT_TYPES.includes(shootType as ShootType)) next.shootType = "Choose what you need photographed.";
    if (message.length < 10) next.message = "Please write at least 10 characters.";

    const fullMessage = date ? `${message}\n\n[Preferred date: ${date}]` : message;
    if (!next.message && fullMessage.length > 2000) next.message = "Message must be 2000 characters or fewer.";

    setFormError("");
    if (Object.keys(next).length > 0) {
      setErrors(next);
      setStatus("idle");
      const first = (["name", "email", "shootType", "message"] as const).find((k) => next[k]);
      if (first) formEl.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus("loading");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message: fullMessage,
          package_name: `Shutter Vibes · ${shootType}`,
          website,
        }),
      });

      if (res.ok) {
        setSentShoot(shootType);
        setStatus("ok");
        formEl.reset();
        return;
      }

      const data = await res.json().catch(() => null);
      if (res.status === 429) {
        const retry =
          typeof data?.retryAfterSec === "number" ? data.retryAfterSec : null;
        setFormError(
          retry
            ? `Too many enquiries. Please try again in about ${Math.ceil(retry / 60)} minutes.`
            : "Too many enquiries. Please try again later."
        );
      } else {
        setFormError(
          data && typeof data.error === "string" ? data.error : "Something went wrong. Please try again."
        );
      }
      setStatus("error");
    } catch {
      setFormError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  const fieldClass = (k: keyof Errors) =>
    `w-full border-b bg-transparent py-3 text-lg text-white focus:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EEDC]/40 placeholder:text-white/55 ${
      errors[k] ? "border-red-400" : "border-white/30"
    }`;

  if (status === "ok") {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <p className="font-display text-3xl text-[#F5EEDC]">Enquiry received</p>
        <p className="text-base leading-7 text-white/85">
          Thank you{sentShoot ? ` for your ${sentShoot.toLowerCase()} enquiry` : ""}. We will be in touch shortly.
        </p>
        <div className="flex flex-wrap gap-4">
          <a
            href="/shutter-vibes/portfolio"
            className="border border-[#F5EEDC] px-6 py-3 text-sm uppercase tracking-[0.2em] text-[#F5EEDC] transition hover:bg-[#F5EEDC] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EEDC]"
          >
            Browse portfolio
          </a>
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setSentShoot("");
            }}
            className="text-sm uppercase tracking-[0.2em] text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-9">
      <div>
        <label htmlFor="sv-name" className={`${LABEL} block`}>Name</label>
        <input
          id="sv-name"
          name="name"
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "sv-name-error" : undefined}
          onChange={() => setErrors((prev) => ({ ...prev, name: undefined }))}
          className={fieldClass("name")}
        />
        {errors.name && (
          <p id="sv-name-error" role="alert" className="mt-2 text-sm text-red-400">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="sv-email" className={`${LABEL} block`}>Email</label>
        <input
          id="sv-email"
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "sv-email-error" : undefined}
          onChange={() => setErrors((prev) => ({ ...prev, email: undefined }))}
          className={fieldClass("email")}
        />
        {errors.email && (
          <p id="sv-email-error" role="alert" className="mt-2 text-sm text-red-400">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="sv-shoot" className={`${LABEL} block`}>What do you need photographed?</label>
        <select
          id="sv-shoot"
          name="shootType"
          defaultValue=""
          aria-invalid={errors.shootType ? true : undefined}
          aria-describedby={errors.shootType ? "sv-shoot-error" : undefined}
          onChange={() => setErrors((prev) => ({ ...prev, shootType: undefined }))}
          className={`${fieldClass("shootType")} appearance-none [color-scheme:dark]`}
        >
          <option value="" disabled>Choose one</option>
          {SHOOT_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {errors.shootType && (
          <p id="sv-shoot-error" role="alert" className="mt-2 text-sm text-red-400">
            {errors.shootType}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="sv-date" className={`${LABEL} block`}>Preferred date (optional)</label>
        <input
          id="sv-date"
          name="shootDate"
          type="date"
          aria-describedby="sv-date-hint"
          className="w-full border-b border-white/30 bg-transparent py-3 text-lg text-white focus:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EEDC]/40 [color-scheme:dark]"
        />
        <p id="sv-date-hint" className="mt-2 text-sm text-white/55">
          Approximate date is fine.
        </p>
      </div>

      <div>
        <label htmlFor="sv-message" className={`${LABEL} block`}>Message / location</label>
        <textarea
          id="sv-message"
          name="message"
          rows={4}
          maxLength={2000}
          placeholder="What is the shoot, where is it, and anything we should know."
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "sv-message-error" : undefined}
          onChange={() => setErrors((prev) => ({ ...prev, message: undefined }))}
          className={`${fieldClass("message")} resize-none`}
        />
        {errors.message && (
          <p id="sv-message-error" role="alert" className="mt-2 text-sm text-red-400">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people, bots tend to fill it */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="sv-website">Website</label>
        <input id="sv-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="group inline-flex items-center gap-3 border border-[#F5EEDC] px-7 py-4 font-body text-sm uppercase tracking-[0.2em] text-[#F5EEDC] transition duration-300 hover:bg-[#F5EEDC] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EEDC] disabled:opacity-50"
      >
        {status === "loading" ? "Sending…" : "Send enquiry"}
        <ArrowIcon className="h-4 w-4" />
      </button>

      {status === "error" && formError && (
        <p role="alert" className="text-base text-red-400">{formError}</p>
      )}
    </form>
  );
}
