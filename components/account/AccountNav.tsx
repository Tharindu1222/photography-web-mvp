"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

function OverviewIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <rect
        x="3.75"
        y="3.75"
        width="7"
        height="7"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="13.25"
        y="3.75"
        width="7"
        height="7"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="3.75"
        y="13.25"
        width="7"
        height="7"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="13.25"
        y="13.25"
        width="7"
        height="7"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function BookingsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <rect
        x="3.75"
        y="5.25"
        width="16.5"
        height="15"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3.75 9.5h16.5M8 3.75v3M16 3.75v3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8.5 13.5h3M8.5 16.5h7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DetailsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="12" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5.5 19.25c1.4-3.1 3.7-4.75 6.5-4.75s5.1 1.65 6.5 4.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const links: Array<{
  href: string;
  label: string;
  icon: (props: { className?: string }) => ReactNode;
}> = [
  { href: "/account", label: "Overview", icon: OverviewIcon },
  { href: "/account/bookings", label: "My bookings", icon: BookingsIcon },
  { href: "/account/details", label: "My details", icon: DetailsIcon },
];

export default function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/customer/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
      <nav className="flex gap-1 sm:gap-2">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/account" && pathname?.startsWith(link.href));
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`inline-flex items-center gap-2 px-3 py-2 text-[10px] tracking-[0.2em] uppercase transition ${
                active ? "text-[#E5A93C]" : "text-[#8E8E93] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={logout}
        className="border border-white/15 px-3 py-2 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] hover:border-[#E5A93C] hover:text-[#E5A93C]"
      >
        Sign out
      </button>
    </div>
  );
}
