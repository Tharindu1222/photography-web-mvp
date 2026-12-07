"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/hero", label: "Hero Section" },
  { href: "/admin/site-images", label: "Site Images" },
  { href: "/admin/about", label: "About Page" },
  { href: "/admin/services", label: "What We Offer" },
  { href: "/admin/spotlight", label: "Our Spotlight" },
  { href: "/admin/packages", label: "Packages" },
  { href: "/admin/shutter-vibes", label: "Shutter Vibes" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="sticky top-0 z-40 flex w-full flex-col border-b border-white/10 bg-[#0A0A0A]/95 px-4 py-4 backdrop-blur-md lg:h-screen lg:w-64 lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-b-0 lg:border-r lg:bg-[#0A0A0A] lg:px-5 lg:py-8 lg:backdrop-blur-none">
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
        className="flex flex-1 flex-row gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:overflow-y-auto lg:pb-0"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-[11px] tracking-[0.15em] uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] lg:border-b-0 lg:border-l-2 ${
                active
                  ? "border-[#E5A93C] bg-white/[0.03] text-[#E5A93C]"
                  : "border-transparent text-[#8E8E93] hover:border-white/20 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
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
