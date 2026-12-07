"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Wordmark from "@/components/home/Wordmark";
import SocialLinks from "@/components/home/SocialLinks";
import { brand, isShutterVibesPath, shutterBrand } from "@/lib/content";

// Shutter Vibes footer, same three-column layout as the Wedlock reference:
// parent brand, sub-brand, then useful links.
const shutterColumns = [
  {
    title: "Velvet Keepsake",
    links: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About Us" },
      { href: "/portfolio", label: "Portfolio" },
      { href: "/reviews", label: "Reviews" },
    ],
  },
  {
    title: "Shutter Vibes",
    links: [
      { href: "/shutter-vibes", label: "Home" },
      { href: "/shutter-vibes#services", label: "Services" },
      { href: "/shutter-vibes/portfolio", label: "Portfolio" },
    ],
  },
  {
    title: "Useful Links",
    links: [
      { href: "/shutter-vibes/contact", label: "Contact" },
      { href: "/", label: "Velvet Keepsake weddings" },
    ],
  },
];

const columns = [
  {
    title: "Velvet Keepsake",
    links: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About Us" },
      { href: "/portfolio", label: "Portfolio" },
      { href: "/reviews", label: "Reviews" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/packages", label: "Packages" },
      { href: "/book", label: "Book" },
      { href: "/account", label: "Account" },
    ],
  },
  {
    title: "Useful Links",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/shutter-vibes", label: "Shutter Vibes" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
];

const iconWrap =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#202622] text-white";

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden>
      <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" strokeLinejoin="round" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" strokeLinejoin="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

type ShutterContact = { phone: string; email: string; address: string };

export default function HomeFooter({ shutterContact }: { shutterContact?: ShutterContact }) {
  const pathname = usePathname();
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  ) {
    return null;
  }

  const onShutter = isShutterVibesPath(pathname);
  const footerColumns = onShutter ? shutterColumns : columns;
  const brandName = onShutter ? shutterBrand.name : brand.name;
  const contact = onShutter && shutterContact ? shutterContact : brand;
  const tel = contact.phone.replace(/\s/g, "");

  return (
    <footer className="relative z-10 bg-[linear-gradient(#080808,transparent)] bg-black text-white">
      <div className="mx-auto w-full max-w-[90rem] px-6 pb-16 pt-20 lg:px-12 lg:pt-24">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-[4vw]">
          <div>
            {onShutter ? (
              <Link href={shutterBrand.home} aria-label="Shutter Vibes, home" className="mb-6 inline-block">
                <Image
                  src={shutterBrand.logo}
                  alt="Shutter Vibes"
                  width={shutterBrand.logoWidth}
                  height={shutterBrand.logoHeight}
                  className="h-12 w-auto"
                />
              </Link>
            ) : (
              <Link href="/" aria-label="Velvet Keepsake, home" className="mb-6 inline-block">
                <Wordmark size="footer" />
              </Link>
            )}

            <div className="mb-6 flex flex-col gap-4 text-base">
              <a
                href={`tel:${tel}`}
                className="flex items-center gap-3 transition-[padding] duration-300 hover:pl-2"
              >
                <span className={iconWrap}>
                  <PhoneIcon />
                </span>
                {contact.phone}
              </a>
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-3 transition-[padding] duration-300 hover:pl-2"
              >
                <span className={iconWrap}>
                  <MailIcon />
                </span>
                {contact.email}
              </a>
              <p className="flex items-center gap-3">
                <span className={iconWrap}>
                  <PinIcon />
                </span>
                {contact.address}
              </p>
            </div>

            <SocialLinks />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerColumns.map((col) => (
              <div key={col.title} className="flex flex-col items-start gap-1">
                <h3 className="mb-2 font-display text-2xl text-white">{col.title}</h3>
                {col.links.map((link) => (
                  <Link
                    key={link.href + link.label}
                    href={link.href}
                    className="group relative overflow-hidden pb-1 pt-2 text-base"
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100"
                    />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-white/25 pt-6 text-sm sm:flex-row">
          <p>
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <Link href="/privacy" className="transition hover:opacity-70">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
