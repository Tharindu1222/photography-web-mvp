"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: (props: { className?: string }) => ReactNode;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

function IconBookings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M7 4.75h10A1.25 1.25 0 0 1 18.25 6v13.25L12 16.5l-6.25 2.75V6A1.25 1.25 0 0 1 7 4.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCustomers({ className }: { className?: string }) {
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

function IconCalendar({ className }: { className?: string }) {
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
    </svg>
  );
}

function IconInquiries({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M5 6.5h14v9.5H12l-3.5 2.5V16H5V6.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconEmail({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <rect
        x="3.75"
        y="5.75"
        width="16.5"
        height="12.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="m4.5 7 7.5 6 7.5-6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconHero({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <rect
        x="3.75"
        y="5.75"
        width="16.5"
        height="12.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3.75 14.5 8.5 11l3 2.5 4-4.5 4.75 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconImages({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <rect
        x="4"
        y="5"
        width="16"
        height="14"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="9" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="m7.5 17 3.5-3.5 2.5 2.5L16 13l3 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconAbout({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 10.5v5M12 7.75v.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconServices({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M5 8.5h14M5 12h14M5 15.5h9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconSpotlight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="m12 4.5 1.8 4.7 5 .3-3.9 3.2 1.3 4.8L12 15.2 7.8 17.5l1.3-4.8-3.9-3.2 5-.3L12 4.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconPackages({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M4.75 8.5 12 4.75 19.25 8.5v7L12 19.25 4.75 15.5v-7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 12.25 19.25 8.5M12 12.25 4.75 8.5M12 12.25V19.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconDiscounts({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M5 5h14v14H5zM8 16 16 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="8.5" cy="8.5" r="1" fill="currentColor" />
      <circle cx="15.5" cy="15.5" r="1" fill="currentColor" />
    </svg>
  );
}

function IconReports({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M5 19.25V12.5h3.5v6.75H5Zm5.25 0V7.75h3.5v11.5h-3.5Zm5.25 0V4.75H19v14.5h-3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconShutter({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="12" cy="13" r="5.25" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="13" r="2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 6.5h3l1 1.5h4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Operations",
    items: [
      { href: "/admin/bookings", label: "Bookings", icon: IconBookings },
      { href: "/admin/customers", label: "Customers", icon: IconCustomers },
      { href: "/admin/calendar", label: "Calendar", icon: IconCalendar },
      { href: "/admin/discounts", label: "Discounts", icon: IconDiscounts },
      { href: "/admin/reports", label: "Reports", icon: IconReports },
      { href: "/admin/inquiries", label: "Inquiries", icon: IconInquiries },
      {
        href: "/admin/email-templates",
        label: "Email Templates",
        icon: IconEmail,
      },
    ],
  },
  {
    title: "Velvet content",
    items: [
      { href: "/admin/hero", label: "Hero Section", icon: IconHero },
      { href: "/admin/site-images", label: "Site Images", icon: IconImages },
      { href: "/admin/about", label: "About Page", icon: IconAbout },
      { href: "/admin/services", label: "What We Offer", icon: IconServices },
      { href: "/admin/spotlight", label: "Our Spotlight", icon: IconSpotlight },
      { href: "/admin/packages", label: "Packages", icon: IconPackages },
    ],
  },
  {
    title: "Sister brand",
    items: [
      {
        href: "/admin/shutter-vibes",
        label: "Shutter Vibes",
        icon: IconShutter,
      },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="sticky top-0 z-40 flex w-full flex-col border-b border-white/10 bg-[#0A0A0A]/95 px-4 py-4 backdrop-blur-md lg:h-screen lg:w-72 lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-b-0 lg:border-r lg:bg-[#0A0A0A] lg:px-5 lg:py-8 lg:backdrop-blur-none">
      <div className="mb-4 flex items-center justify-between gap-3 lg:mb-8 lg:block">
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
            Admin
          </p>
          <h1 className="mt-1 font-display text-lg font-light text-[#F5F5F7] lg:mt-2 lg:text-xl">
            Curator Panel
          </h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="border border-white/15 px-3 py-2 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:border-[#E5A93C] hover:text-[#E5A93C] lg:hidden"
        >
          Sign out
        </button>
      </div>

      <nav
        aria-label="Admin sections"
        className="flex flex-1 flex-row gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:gap-6 lg:overflow-y-auto lg:pb-0"
      >
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="min-w-max lg:min-w-0">
            <p className="mb-2 px-3 text-[9px] tracking-[0.22em] uppercase text-[#8E8E93] lg:px-0">
              {section.title}
            </p>
            <div className="flex flex-row gap-1 lg:flex-col lg:gap-0.5">
              {section.items.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname?.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-2.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[11px] tracking-[0.14em] uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] lg:border-b-0 lg:border-l-2 ${
                      active
                        ? "border-[#E5A93C] bg-white/[0.04] text-[#E5A93C]"
                        : "border-transparent text-[#8E8E93] hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 opacity-90" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-4 hidden flex-col gap-2 border-t border-white/10 pt-5 lg:mt-8 lg:flex">
        <Link
          href="/"
          className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:text-white"
        >
          View Site ↗
        </Link>
        <button
          type="button"
          onClick={logout}
          className="border border-white/15 px-4 py-2 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:border-[#E5A93C] hover:text-[#E5A93C]"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
