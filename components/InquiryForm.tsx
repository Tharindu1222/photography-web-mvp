"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowIcon } from "@/components/home/AnimatedButton";
import { brand, social } from "@/lib/content";

type Props = {
  title?: string;
  submitLabel?: string;
  /** Package the visitor is inquiring about. Falls back to `?package=`. */
  defaultPackage?: string;
};

type FieldName = "name" | "email" | "wedding_date" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;
type Status = "idle" | "loading" | "ok" | "error";

const FIELD_NAMES: FieldName[] = ["name", "email", "wedding_date", "message"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELDS: {
  name: FieldName;
  label: string;
  type: string;
  autoComplete?: string;
}[] = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "wedding_date", label: "Wedding date", type: "date" },
];

function validate(values: {
  name: string;
  email: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const message = values.message.trim();
  if (name.length < 2) errors.name = "Please enter at least 2 characters.";
  if (!EMAIL_RE.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (message.length < 10)
    errors.message = "Please write at least 10 characters.";
  else if (message.length > 2000)
    errors.message = "Message must be 2000 characters or fewer.";
  return errors;
}

function InquiryFormInner({
  title,
  submitLabel = "Send inquiry",
  defaultPackage,
}: Props) {
  const searchParams = useSearchParams();
  const packageName = (defaultPackage ?? searchParams.get("package") ?? "")
    .trim()
    .slice(0, 255);
  const shootName = (searchParams.get("shoot") ?? "").trim().slice(0, 255);

  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [retryAfterSec, setRetryAfterSec] = useState<number | null>(null);
  const [sentContext, setSentContext] = useState<{
    packageName: string;
    shootName: string;
  } | null>(null);

  function clearError(field: FieldName) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);

    const values = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      message: String(form.get("message") ?? ""),
    };
    const clientErrors = validate(values);
    setFormError("");
    setRetryAfterSec(null);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus("idle");
      const first = FIELD_NAMES.find((f) => clientErrors[f]);
      if (first) formEl.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setFieldErrors({});
    setStatus("loading");

    const interest = packageName
      ? packageName
      : shootName
        ? `Inspired by ${shootName}`
        : "";

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          wedding_date: form.get("wedding_date") || null,
          message: values.message.trim(),
          website: String(form.get("website") ?? ""),
          ...(interest ? { package_name: interest } : {}),
        }),
      });

      if (res.ok) {
        setSentContext({ packageName, shootName });
        setStatus("ok");
        formEl.reset();
        return;
      }

      const data = await res.json().catch(() => null);
      if (res.status === 429) {
        const retry =
          typeof data?.retryAfterSec === "number" ? data.retryAfterSec : null;
        setRetryAfterSec(retry);
        setFormError(
          retry
            ? `Too many inquiries. Please try again in about ${Math.ceil(retry / 60)} minutes.`
            : "Too many inquiries. Please try again later."
        );
        setStatus("error");
        return;
      }
      if (res.status === 422 && Array.isArray(data?.issues)) {
        const next: FieldErrors = {};
        for (const issue of data.issues as { path?: string; message?: string }[]) {
          const key = FIELD_NAMES.find((f) => f === issue.path);
          if (key && !next[key]) next[key] = issue.message || "Invalid value.";
        }
        setFieldErrors(next);
        setFormError(
          Object.keys(next).length > 0
            ? "Please fix the highlighted fields."
            : "Please check your details and try again."
        );
      } else {
        setFormError(
          (data && typeof data.error === "string" && data.error) ||
            "Something went wrong. Please try again."
        );
      }
      setStatus("error");
    } catch {
      setFormError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  const labelClass = "mb-2 block text-base text-white/85";
  const inputClass = (field: FieldName) =>
    `w-full rounded-lg border bg-white/[0.03] px-4 py-3 text-base text-white outline-none transition-colors duration-300 placeholder:text-white/55 focus:border-white/60 focus-visible:ring-2 focus-visible:ring-white/30 [color-scheme:dark] ${
      fieldErrors[field] ? "border-red-400" : "border-white/15"
    }`;

  if (status === "ok") {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        {title && <h2 className="font-display text-2xl text-white">{title}</h2>}
        <div className="rounded-xl border border-white/40 bg-[#202622] px-6 py-8">
          <p className="font-display text-3xl text-white">Inquiry received</p>
          <p className="mt-3 text-base leading-7 text-white/85">
            Thank you. We will reply shortly — usually within one business day.
          </p>
          {sentContext?.packageName && (
            <p className="mt-4 text-base text-white/75">
              Package: <span className="text-white">{sentContext.packageName}</span>
            </p>
          )}
          {sentContext?.shootName && (
            <p className="mt-2 text-base text-white/75">
              Inspired by: <span className="text-white">{sentContext.shootName}</span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={`tel:${brand.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center rounded-lg border border-white/20 px-5 py-3 text-base text-white transition hover:bg-[#202622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Call {brand.phone}
          </a>
          <a
            href={social.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-lg border border-white/20 px-5 py-3 text-base text-white transition hover:bg-[#202622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            WhatsApp
          </a>
          <a
            href="/portfolio"
            className="inline-flex items-center rounded-lg border border-white/20 px-5 py-3 text-base text-white transition hover:bg-[#202622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Browse portfolio
          </a>
        </div>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setSentContext(null);
          }}
          className="text-base text-white/70 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7">
      {title && <h2 className="font-display text-2xl text-white">{title}</h2>}

      {packageName && (
        <div className="rounded-xl border border-white/40 bg-[#202622] px-6 py-5">
          <p className="font-display text-lg italic text-white/75">Selected package</p>
          <p className="mt-1 font-display text-3xl leading-tight text-white">{packageName}</p>
        </div>
      )}

      {!packageName && shootName && (
        <div className="rounded-xl border border-white/40 bg-[#202622] px-6 py-5">
          <p className="font-display text-lg italic text-white/75">Inspired by</p>
          <p className="mt-1 font-display text-3xl leading-tight text-white">{shootName}</p>
        </div>
      )}

      {FIELDS.map((field) => (
        <div key={field.name} className="group">
          <label htmlFor={`inquiry-${field.name}`} className={labelClass}>
            {field.label}
            {field.name === "wedding_date" && (
              <span className="ml-2 text-sm font-normal text-white/55">(optional)</span>
            )}
          </label>
          <input
            id={`inquiry-${field.name}`}
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            required={field.name !== "wedding_date"}
            aria-invalid={fieldErrors[field.name] ? true : undefined}
            aria-describedby={
              fieldErrors[field.name]
                ? `inquiry-${field.name}-error`
                : field.name === "wedding_date"
                  ? "inquiry-wedding_date-hint"
                  : undefined
            }
            onChange={() => clearError(field.name)}
            className={inputClass(field.name)}
          />
          {field.name === "wedding_date" && !fieldErrors[field.name] && (
            <p id="inquiry-wedding_date-hint" className="mt-2 text-sm text-white/55">
              Approximate date is fine.
            </p>
          )}
          {fieldErrors[field.name] && (
            <p
              id={`inquiry-${field.name}-error`}
              role="alert"
              className="mt-2 text-sm text-red-400"
            >
              {fieldErrors[field.name]}
            </p>
          )}
        </div>
      ))}

      <div className="group">
        <label htmlFor="inquiry-message" className={labelClass}>
          Message / location
        </label>
        <textarea
          id="inquiry-message"
          name="message"
          required
          rows={5}
          maxLength={2000}
          placeholder="Tell us about your celebration and city…"
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={
            fieldErrors.message ? "inquiry-message-error" : undefined
          }
          onChange={() => clearError("message")}
          className={`${inputClass("message")} resize-none`}
        />
        {fieldErrors.message && (
          <p
            id="inquiry-message-error"
            role="alert"
            className="mt-2 text-sm text-red-400"
          >
            {fieldErrors.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-10000px",
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        <label htmlFor="inquiry-website">Website</label>
        <input
          id="inquiry-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <motion.button
        type="submit"
        disabled={status === "loading"}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/5 bg-black/75 bg-[linear-gradient(64deg,#141414,transparent)] px-6 py-3 text-base text-white shadow-[0_2px_5px_rgba(50,50,50,0.2)] backdrop-blur-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
      >
        <span className="relative z-[4]">
          {status === "loading" ? "Sending…" : submitLabel}
        </span>
        <ArrowIcon className="relative z-[4] h-4 w-4" />
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 z-[3] w-0 bg-[#202622] transition-[width] duration-500 ease-out group-hover:w-full motion-reduce:transition-none"
        />
      </motion.button>

      {status === "error" && formError && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-base text-red-400"
        >
          {formError}
          {retryAfterSec != null && retryAfterSec > 0 ? "" : null}
        </motion.p>
      )}
    </form>
  );
}

export default function InquiryForm(props: Props) {
  return (
    <Suspense
      fallback={
        <p className="min-h-[28rem] text-base text-white/70" role="status">
          Loading inquiry form…
        </p>
      }
    >
      <InquiryFormInner {...props} />
    </Suspense>
  );
}
