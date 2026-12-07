"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Wordmark from "@/components/home/Wordmark";
import SocialLinks from "@/components/home/SocialLinks";
import { brand, isShutterVibesPath, shutterBrand, shutterVibes } from "@/lib/content";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/packages", label: "Packages" },
  { href: "/book", label: "Book" },
  { href: "/contact", label: "Contact" },
];

const menuLeft = navLinks.slice(0, 3);
const menuRight = navLinks.slice(3);

function ProfileIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={className}
    >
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

const accountMenuLinks = [
  { href: "/account", label: "Overview" },
  { href: "/account/bookings", label: "My bookings" },
  { href: "/account/details", label: "My details" },
];

const shutterNavLinks = [
  { href: shutterBrand.home, label: "Home" },
  { href: `${shutterBrand.home}#services`, label: "Services" },
  { href: "/shutter-vibes/portfolio", label: "Portfolio" },
  { href: "/shutter-vibes/book", label: "Book" },
  { href: "/shutter-vibes/contact", label: "Contact" },
];

const shutterMenuLeft = shutterNavLinks.slice(0, 3);
const shutterMenuRight = shutterNavLinks.slice(3);

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export default function HomeHeader({
  menuBackground,
  customerName = null,
}: {
  menuBackground: string;
  customerName?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [openFor, setOpenFor] = useState(pathname);
  const menuId = useId();
  const accountMenuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const accountWrapRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  if (openFor !== pathname) {
    setOpenFor(pathname);
    setOpen(false);
    setAccountOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointer = (e: MouseEvent | PointerEvent) => {
      if (!accountWrapRef.current?.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");
    if (main) main.inert = true;
    if (footer) footer.inert = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = menuRef.current;
    const focusables = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1
      );

    requestAnimationFrame(() => {
      const items = focusables();
      (items[0] ?? dialog)?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !dialog.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !dialog.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      if (main) main.inert = false;
      if (footer) footer.inert = false;
      (restoreFocusRef.current ?? menuButtonRef.current)?.focus();
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  const onShutter = isShutterVibesPath(pathname);
  const headerLinks = onShutter ? shutterNavLinks : navLinks;
  const menuColumns = onShutter ? [shutterMenuLeft, shutterMenuRight] : [menuLeft, menuRight];
  const pill = onShutter
    ? {
        href: "/",
        name: brand.name,
        hint: "Wedding photography",
        current: false,
      }
    : {
        href: shutterVibes.href,
        name: shutterVibes.name,
        hint: "Portraits & events",
        current: pathname === shutterVibes.href || pathname.startsWith(`${shutterVibes.href}/`),
      };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled || open
            ? "border-b border-white/10 bg-black/60 backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-black/55 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between px-6 lg:h-20 lg:px-12">
          {onShutter ? (
            <Link href={shutterBrand.home} aria-label="Shutter Vibes, home" className="min-w-0 shrink">
              <Image
                src={shutterBrand.logo}
                alt="Shutter Vibes"
                width={shutterBrand.logoWidth}
                height={shutterBrand.logoHeight}
                className="h-10 w-auto max-w-[34vw] object-contain object-left sm:h-12 lg:h-14"
              />
            </Link>
          ) : (
            <Link href="/" aria-label="Velvet Keepsake, home" className="min-w-0 shrink">
              <Wordmark size="header" className="max-w-[34vw] object-contain object-left sm:max-w-none" />
            </Link>
          )}

          <nav aria-label="Primary" className="hidden h-full lg:flex">
            {headerLinks.map((link) => {
              const active =
                link.href === "/" || link.href === shutterBrand.home
                  ? pathname === link.href
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="group relative flex h-full items-center overflow-hidden px-4 text-base text-white transition-colors duration-500 hover:bg-gradient-to-b hover:from-transparent hover:to-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {link.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-0 h-px origin-left bg-white transition-transform duration-500 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div ref={accountWrapRef} className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  aria-controls={accountMenuId}
                  onClick={() => {
                    setOpen(false);
                    setAccountOpen((v) => !v);
                  }}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    pathname === "/account" ||
                    pathname.startsWith("/account/") ||
                    accountOpen
                      ? "border-[#E5A93C]/60 text-[#E5A93C]"
                      : "border-white/25 text-white/80 hover:border-white/50 hover:text-white"
                  }`}
                >
                  <ProfileIcon className="h-4 w-4" />
                </button>
                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      id={accountMenuId}
                      role="menu"
                      aria-label="Account"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-[calc(100%+0.5rem)] z-[60] min-w-[13rem] border border-white/15 bg-black/95 py-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)] backdrop-blur-md"
                    >
                      {customerName ? (
                        <>
                          <div className="border-b border-white/10 px-4 py-3">
                            <p className="text-[9px] uppercase tracking-[0.2em] text-[#8E8E93]">
                              Signed in
                            </p>
                            <p className="mt-1 truncate text-sm text-white">
                              {customerName}
                            </p>
                          </div>
                          {accountMenuLinks.map((link) => {
                            const active =
                              link.href === "/account"
                                ? pathname === "/account"
                                : pathname === link.href ||
                                  pathname.startsWith(`${link.href}/`);
                            return (
                              <Link
                                key={link.href}
                                href={link.href}
                                role="menuitem"
                                onClick={() => setAccountOpen(false)}
                                aria-current={active ? "page" : undefined}
                                className={`block px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] transition ${
                                  active
                                    ? "bg-white/[0.06] text-[#E5A93C]"
                                    : "text-white/80 hover:bg-white/[0.06] hover:text-white"
                                }`}
                              >
                                {link.label}
                              </Link>
                            );
                          })}
                          <div className="mt-1 border-t border-white/10 pt-1">
                            <button
                              type="button"
                              role="menuitem"
                              disabled={loggingOut}
                              onClick={async () => {
                                setLoggingOut(true);
                                try {
                                  await fetch("/api/auth/customer/logout", {
                                    method: "POST",
                                  });
                                  setAccountOpen(false);
                                  router.push("/login");
                                  router.refresh();
                                } finally {
                                  setLoggingOut(false);
                                }
                              }}
                              className="block w-full px-4 py-2.5 text-left text-[10px] uppercase tracking-[0.18em] text-[#8E8E93] transition hover:bg-white/[0.06] hover:text-[#E5A93C] disabled:opacity-60"
                            >
                              {loggingOut ? "Signing out…" : "Log out"}
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <Link
                            href="/login"
                            role="menuitem"
                            onClick={() => setAccountOpen(false)}
                            className="block px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-white/80 transition hover:bg-white/[0.06] hover:text-white"
                          >
                            Sign in
                          </Link>
                          <Link
                            href="/register"
                            role="menuitem"
                            onClick={() => setAccountOpen(false)}
                            className="block px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-white/80 transition hover:bg-white/[0.06] hover:text-white"
                          >
                            Create account
                          </Link>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            <Link
              href={pill.href}
              aria-current={pill.current ? "page" : undefined}
              aria-label={`${pill.name} — ${pill.hint}`}
              title={pill.hint}
              className="inline-flex max-w-[42vw] items-center gap-1.5 truncate rounded-full border border-white/25 bg-transparent px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white/80 transition hover:border-white/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:max-w-none sm:px-3.5"
            >
              {pill.name}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls={menuId}
              aria-haspopup="dialog"
              onClick={() => {
                setAccountOpen(false);
                setOpen((v) => !v);
              }}
              className="relative flex h-10 w-10 items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="relative block h-4 w-7">
                <span
                  className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                    open ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 top-1/2 block h-px w-full bg-current transition-opacity duration-300 ${
                    open ? "opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                    open ? "top-1/2 -rotate-45" : "top-full"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-black outline-none"
          >
            <Image
              src={menuBackground}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/90" />

            <div className="relative mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-between px-6 pb-8 pt-28 lg:px-12">
              <div className="grid gap-10 md:grid-cols-2">
                {menuColumns.map((column, c) => (
                  <ul key={c} className="flex flex-col gap-3">
                    {column.map((link, i) => (
                      <motion.li
                        key={link.href + link.label}
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.1 + (c * 4 + i) * 0.05,
                          duration: 0.6,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className="group relative inline-block overflow-hidden font-display text-[clamp(2rem,5vw,3.5rem)] leading-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        >
                          {link.label}
                          <span
                            aria-hidden
                            className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                          />
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/20 pt-6">
                <div className="flex flex-wrap items-center gap-6">
                  <Link
                    href="/account"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-2 text-base text-white transition hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <ProfileIcon className="h-4 w-4" />
                    Account
                  </Link>
                  {!onShutter && (
                    <Link
                      href="/#faq"
                      onClick={() => setOpen(false)}
                      className="text-base text-white transition hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      FAQ
                    </Link>
                  )}
                  <Link
                    href={pill.href}
                    onClick={() => setOpen(false)}
                    className="text-base text-white/80 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {pill.name}
                  </Link>
                </div>
                <SocialLinks />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
