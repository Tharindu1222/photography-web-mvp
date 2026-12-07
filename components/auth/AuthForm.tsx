"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

type Mode = "login" | "register";
type LoginStep = "credentials" | "otp" | "forgot" | "reset";

function MailIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="m4.5 7.5 7.5 5.5 7.5-5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect
        x="5"
        y="10"
        width="14"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 10V8a4 4 0 0 1 8 0v2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="2.75" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M3 3l18 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M9.9 5.3A10.4 10.4 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.6 16.6 0 0 1-3.1 3.6M6.1 6.5A16.3 16.3 0 0 0 2.5 12S6 18.5 12 18.5c1.4 0 2.7-.3 3.9-.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M5 12h12.5M13 6.5 18.5 12 13 17.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#4285F4"
        d="M21.6 12.2c0-.7-.1-1.5-.2-2.2H12v4.3h5.4a4.6 4.6 0 0 1-2 3v2.8h3.5c2-1.9 3.2-4.6 3.2-7.9Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.9 0 5.3-1 7-2.6l-3.5-2.8c-1 .7-2.2 1.1-3.5 1.1-2.8 0-5.2-1.9-6-4.5H2.4V16A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6 13.2A6 6 0 0 1 6 9.4V6.6H2.4a10 10 0 0 0 0 9.4L6 13.2Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.4c1.6 0 3 .5 4.1 1.6l3.1-3A10 10 0 0 0 2.4 6.6L6 9.4c.8-2.5 3.2-4 6-4Z"
      />
    </svg>
  );
}

const fieldClass =
  "w-full rounded-lg border border-white/10 bg-black/55 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#E5A93C]/70";

type OtpState = {
  challenge: string;
  emailMasked: string;
  phoneMasked?: string;
  role: "customer" | "admin";
  otpDelivery?: "email" | "sms" | "both" | "console";
};

export default function AuthForm({
  mode,
  googleOAuthEnabled = false,
}: {
  mode: Mode;
  googleOAuthEnabled?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";
  const googleError =
    searchParams.get("error") === "google"
      ? "Google sign-in could not be completed. Please try again."
      : "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<LoginStep>("credentials");
  const [otp, setOtp] = useState("");
  const [otpState, setOtpState] = useState<OtpState | null>(null);
  const [resetChallenge, setResetChallenge] = useState<string | null>(null);
  const [resetEmailMasked, setResetEmailMasked] = useState("");
  const [resetOtpDelivery, setResetOtpDelivery] = useState<
    "email" | "console" | null
  >(null);

  function finishLogin(role: "customer" | "admin") {
    if (role === "admin") {
      const dest =
        next.startsWith("/admin") && !next.startsWith("/admin/login")
          ? next
          : "/admin";
      router.push(dest);
    } else {
      const dest =
        next.startsWith("/") && !next.startsWith("/admin") ? next : "/";
      router.push(dest);
    }
    router.refresh();
  }

  async function onSubmitCredentials(e: FormEvent) {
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
        const customerData = await customerRes.json().catch(() => null);
        if (customerRes.ok && customerData?.requiresOtp) {
          setOtpState({
            challenge: customerData.challenge,
            emailMasked: customerData.emailMasked,
            phoneMasked: customerData.phoneMasked,
            role: "customer",
            otpDelivery: customerData.otpDelivery,
          });
          setOtp("");
          setStep("otp");
          return;
        }
        if (customerRes.ok) {
          finishLogin("customer");
          return;
        }

        const adminRes = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const adminData = await adminRes.json().catch(() => null);
        if (adminRes.ok && adminData?.requiresOtp) {
          setOtpState({
            challenge: adminData.challenge,
            emailMasked: adminData.emailMasked,
            phoneMasked: adminData.phoneMasked,
            role: "admin",
            otpDelivery: adminData.otpDelivery,
          });
          setOtp("");
          setStep("otp");
          return;
        }
        if (adminRes.ok) {
          finishLogin("admin");
          return;
        }

        throw new Error(
          (customerData &&
            typeof customerData.error === "string" &&
            customerData.error) ||
            (adminData &&
              typeof adminData.error === "string" &&
              adminData.error) ||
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

  async function onSubmitOtp(e: FormEvent) {
    e.preventDefault();
    if (!otpState) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challenge: otpState.challenge,
          otp: otp.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Invalid code"
        );
      }
      finishLogin(data?.role === "admin" ? "admin" : otpState.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function resendOtp() {
    if (!otpState) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challenge: otpState.challenge }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not resend code"
        );
      }
      setOtpState({
        challenge: data.challenge,
        emailMasked: data.emailMasked || otpState.emailMasked,
        phoneMasked: data.phoneMasked || otpState.phoneMasked,
        role: data.role || otpState.role,
        otpDelivery: data.otpDelivery || otpState.otpDelivery,
      });
      setOtp("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitForgot(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not send reset code"
        );
      }
      if (data?.challenge) {
        setResetChallenge(data.challenge);
        setResetEmailMasked(data.emailMasked || email);
        setResetOtpDelivery(
          data.otpDelivery === "console" ? "console" : "email"
        );
        setOtp("");
        setPassword("");
        setConfirmPassword("");
        setStep("reset");
        setInfo("Enter the code from your email, then choose a new password.");
      } else {
        setInfo(
          (data && typeof data.message === "string" && data.message) ||
            "If that email is registered, a reset code has been sent."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitReset(e: FormEvent) {
    e.preventDefault();
    if (!resetChallenge) return;
    setError("");
    setInfo("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challenge: resetChallenge,
          otp: otp.trim(),
          password,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not reset password"
        );
      }
      setResetChallenge(null);
      setOtp("");
      setConfirmPassword("");
      setPassword("");
      setStep("credentials");
      setInfo("Password updated. Sign in with your new password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function resendResetCode() {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Could not resend code"
        );
      }
      if (data?.challenge) {
        setResetChallenge(data.challenge);
        setResetEmailMasked(data.emailMasked || email);
        setResetOtpDelivery(
          data.otpDelivery === "console" ? "console" : "email"
        );
        setOtp("");
        setInfo("A new reset code was sent.");
      } else {
        setInfo(
          (data && typeof data.message === "string" && data.message) ||
            "If that email is registered, a reset code has been sent."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (mode === "login" && step === "forgot") {
    return (
      <form onSubmit={onSubmitForgot} className="w-full space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg text-white">Reset password</h2>
          <p className="text-sm text-white/65">
            Enter your account email. We will send a 6-digit code if it is
            registered.
          </p>
        </div>

        <label className="block space-y-2">
          <span className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-white/45">
            <MailIcon className="h-3.5 w-3.5 text-[#E5A93C]" />
            Email
          </span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className={fieldClass}
          />
        </label>

        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}
        {info && !error && (
          <p className="rounded-lg border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-3 py-2 text-sm text-[#E5A93C]">
            {info}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E5A93C] to-[#d4922a] px-4 py-3.5 text-[11px] tracking-[0.22em] uppercase text-black transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Sending…" : "Send reset code"}
          {!loading && (
            <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setStep("credentials");
            setError("");
            setInfo("");
          }}
          className="w-full text-center text-sm text-white/45 transition hover:text-white"
        >
          ← Back to sign in
        </button>
      </form>
    );
  }

  if (mode === "login" && step === "reset" && resetChallenge) {
    return (
      <form onSubmit={onSubmitReset} className="w-full space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg text-white">Choose a new password</h2>
          <p className="text-sm text-white/65">
            Code sent to <span className="text-white">{resetEmailMasked}</span>.
          </p>
        </div>

        {resetOtpDelivery === "console" && (
          <p className="rounded-lg border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-3 py-2 text-xs text-[#E5A93C]">
            Email is in test mode — the code was printed in the server terminal (
            <code className="text-white/80">[email:dev-fallback]</code>).
          </p>
        )}

        <label className="block space-y-2">
          <span className="text-[10px] tracking-[0.2em] uppercase text-white/45">
            Reset code
          </span>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            className={`${fieldClass} tracking-[0.35em]`}
          />
        </label>

        <label className="block space-y-2">
          <span className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-white/45">
            <LockIcon className="h-3.5 w-3.5 text-[#E5A93C]" />
            New password
          </span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className={`${fieldClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 transition hover:text-white"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOffIcon className="h-4.5 w-4.5" />
              ) : (
                <EyeIcon className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
        </label>

        <label className="block space-y-2">
          <span className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-white/45">
            <LockIcon className="h-3.5 w-3.5 text-[#E5A93C]" />
            Confirm password
          </span>
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
            className={fieldClass}
          />
        </label>

        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}
        {info && !error && (
          <p className="rounded-lg border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-3 py-2 text-sm text-[#E5A93C]">
            {info}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E5A93C] to-[#d4922a] px-4 py-3.5 text-[11px] tracking-[0.22em] uppercase text-black transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Updating…" : "Update password"}
          {!loading && (
            <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          )}
        </button>

        <div className="flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={() => {
              setStep("forgot");
              setResetChallenge(null);
              setOtp("");
              setPassword("");
              setConfirmPassword("");
              setError("");
              setInfo("");
            }}
            className="text-white/45 transition hover:text-white"
          >
            ← Back
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={resendResetCode}
            className="text-[#E5A93C] transition hover:text-[#f0bf5f] disabled:opacity-50"
          >
            Resend code
          </button>
        </div>
      </form>
    );
  }

  if (mode === "login" && step === "otp" && otpState) {
    return (
      <form onSubmit={onSubmitOtp} className="w-full space-y-5">
        <p className="text-sm text-white/65">
          Enter the 6-digit code we sent to{" "}
          <span className="text-white">{otpState.emailMasked}</span>
          {otpState.phoneMasked ? (
            <>
              {" "}
              and SMS{" "}
              <span className="text-white">{otpState.phoneMasked}</span>
            </>
          ) : null}
          .
        </p>
        {otpState.otpDelivery === "console" && (
          <p className="rounded-lg border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-3 py-2 text-xs text-[#E5A93C]">
            Email/SMS providers are in test mode or not configured — the code
            was printed in the server terminal (
            <code className="text-white/80">[email:dev-fallback]</code> /{" "}
            <code className="text-white/80">[sms:dev]</code>).
          </p>
        )}
        {(otpState.otpDelivery === "sms" ||
          otpState.otpDelivery === "both") && (
          <p className="text-xs text-white/40">
            SMS sent via Text.lk
            {otpState.otpDelivery === "both" ? " (also emailed)" : ""}.
          </p>
        )}

        <label className="block space-y-2">
          <span className="text-[10px] tracking-[0.2em] uppercase text-white/45">
            Verification code
          </span>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            className={`${fieldClass} tracking-[0.35em]`}
          />
        </label>

        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E5A93C] to-[#d4922a] px-4 py-3.5 text-[11px] tracking-[0.22em] uppercase text-black transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Verifying…" : "Verify & sign in"}
          {!loading && (
            <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          )}
        </button>

        <div className="flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={() => {
              setStep("credentials");
              setOtpState(null);
              setOtp("");
              setError("");
            }}
            className="text-white/45 transition hover:text-white"
          >
            ← Back
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={resendOtp}
            className="text-[#E5A93C] transition hover:text-[#f0bf5f] disabled:opacity-50"
          >
            Resend code
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmitCredentials} className="w-full space-y-5">
      {googleOAuthEnabled && (
        <>
          <a
            href="/api/auth/google/start"
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-white/15 bg-white px-4 py-3 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
          >
            <GoogleIcon className="h-5 w-5" />
            Continue with Google
          </a>
          <div className="flex items-center gap-3" aria-hidden>
            <span className="h-px flex-1 bg-white/10" />
            <span className="text-[10px] tracking-[0.18em] uppercase text-white/35">
              or
            </span>
            <span className="h-px flex-1 bg-white/10" />
          </div>
        </>
      )}

      {mode === "register" && (
        <>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/45">
              Full name
            </span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/45">
              Phone
            </span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Optional"
              className={fieldClass}
            />
          </label>
        </>
      )}

      <label className="block space-y-2">
        <span className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-white/45">
          <MailIcon className="h-3.5 w-3.5 text-[#E5A93C]" />
          Email
        </span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className={fieldClass}
        />
      </label>

      <label className="block space-y-2">
        <span className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-white/45">
          <LockIcon className="h-3.5 w-3.5 text-[#E5A93C]" />
          Password
        </span>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className={`${fieldClass} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 transition hover:text-white"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOffIcon className="h-4.5 w-4.5" />
            ) : (
              <EyeIcon className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </label>

      {mode === "login" && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-white/55">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-white/30 bg-transparent accent-[#E5A93C]"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => {
              setStep("forgot");
              setError("");
              setInfo("");
              setOtp("");
              setResetChallenge(null);
            }}
            className="text-[#D9A24D] transition hover:text-[#E5A93C] hover:underline"
          >
            Forgot password?
          </button>
        </div>
      )}

      {(error || googleError) && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error || googleError}
        </p>
      )}
      {info && !error && !googleError && (
        <p className="rounded-lg border border-[#E5A93C]/35 bg-[#E5A93C]/10 px-3 py-2 text-sm text-[#E5A93C]">
          {info}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E5A93C] to-[#d4922a] px-4 py-3.5 text-[11px] tracking-[0.22em] uppercase text-black transition hover:brightness-110 disabled:opacity-60"
      >
        {loading
          ? "Please wait…"
          : mode === "login"
            ? "Sign in"
            : "Create account"}
        {!loading && (
          <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
        )}
      </button>

      <p className="text-center text-sm text-white/45">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link
              href={
                next !== "/"
                  ? `/register?next=${encodeURIComponent(next)}`
                  : "/register"
              }
              className="text-[#E5A93C] hover:underline"
            >
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already registered?{" "}
            <Link
              href={
                next !== "/"
                  ? `/login?next=${encodeURIComponent(next)}`
                  : "/login"
              }
              className="text-[#E5A93C] hover:underline"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
