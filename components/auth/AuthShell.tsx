import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";

type Mode = "login" | "register";

type Props = {
  mode: Mode;
  backgroundImage: string;
  nextPath?: string | null;
  googleOAuthEnabled?: boolean;
};

const COPY = {
  login: {
    title: "Sign in",
    leftBody:
      "Sign in to manage bookings, invoices, and every detail of your wedding photography journey across Sri Lanka.",
    mobileHint: "Access your bookings, invoices, and wedding details.",
    desktopHint: "Welcome back — continue where you left off.",
  },
  register: {
    title: "Create account",
    leftBody:
      "Create an account to check availability, customize a package, and pay your deposit online.",
    mobileHint:
      "Register to check availability, customize a package, and pay your deposit.",
    desktopHint: "Join Velvet Keepsake — start your wedding story here.",
  },
} as const;

function toggleHref(mode: Mode, nextPath?: string | null) {
  const base = mode === "login" ? "/login" : "/register";
  if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("/admin")) {
    return `${base}?next=${encodeURIComponent(nextPath)}`;
  }
  return base;
}

export default function AuthShell({
  mode,
  backgroundImage,
  nextPath,
  googleOAuthEnabled = false,
}: Props) {
  const copy = COPY[mode];

  return (
    <div className="relative isolate min-h-[100dvh] overflow-hidden bg-black text-white">
      <Image
        src={backgroundImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[center_30%]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />

      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-[90rem] items-center px-5 pb-16 pt-28 sm:px-8 lg:px-12 lg:pt-24">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 xl:gap-24">
          <div className="relative hidden max-w-xl lg:block">
            <p className="text-[11px] tracking-[0.35em] uppercase text-[#E5A93C]">
              Velvet Keepsake
            </p>
            <h1 className="mt-5 font-display text-5xl font-light leading-[1.05] tracking-tight text-white xl:text-6xl">
              Your story,
              <br />
              <span className="italic text-white/85">beautifully kept.</span>
            </h1>
            <div className="mt-6 h-px w-24 bg-gradient-to-r from-[#E5A93C] to-transparent" />
            <p className="mt-6 max-w-md text-base leading-relaxed text-white/65">
              {copy.leftBody}
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[26rem] lg:mx-0 lg:justify-self-end">
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-[#E5A93C]/35 via-white/10 to-transparent opacity-70" />
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/70 p-7 shadow-[0_40px_120px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:p-9">
              <div className="pointer-events-none absolute -left-10 bottom-0 h-36 w-36 rounded-full bg-[#E5A93C]/15 blur-3xl" />

              <div className="mb-6 grid grid-cols-2 rounded-lg border border-white/10 bg-black/40 p-1">
                <Link
                  href={toggleHref("login", nextPath)}
                  className={`rounded-md px-3 py-2.5 text-center text-[10px] tracking-[0.18em] uppercase transition ${
                    mode === "login"
                      ? "bg-[#E5A93C] text-black"
                      : "text-white/55 hover:text-white"
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  href={toggleHref("register", nextPath)}
                  className={`rounded-md px-3 py-2.5 text-center text-[10px] tracking-[0.18em] uppercase transition ${
                    mode === "register"
                      ? "bg-[#E5A93C] text-black"
                      : "text-white/55 hover:text-white"
                  }`}
                >
                  Create account
                </Link>
              </div>

              <p className="font-display text-lg italic text-white/70">Account</p>
              <h2 className="mt-1 font-display text-4xl font-medium tracking-tight text-white sm:text-[2.75rem]">
                {copy.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/55 lg:hidden">
                {copy.mobileHint}
              </p>
              <p className="mt-3 hidden text-sm leading-relaxed text-white/55 lg:block">
                {copy.desktopHint}
              </p>

              <div className="mt-8">
                <Suspense
                  fallback={
                    <p className="text-sm text-white/50">Loading…</p>
                  }
                >
                  <AuthForm
                    mode={mode}
                    googleOAuthEnabled={googleOAuthEnabled}
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
