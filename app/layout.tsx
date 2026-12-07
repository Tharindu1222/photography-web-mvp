import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import "./globals.css";
import PageTransition from "@/components/PageTransition";
import ScrollSetup from "@/components/ScrollSetup";
import HomeHeader from "@/components/home/HomeHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { getCustomerSession } from "@/lib/customer-auth";
import { getPool } from "@/lib/db";
import { getShutterSettings, getSingletonBlock } from "@/lib/data";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Velvet Keepsake — Sri Lanka's Finest Wedding Photography",
    template: "%s · Velvet Keepsake",
  },
  description:
    "Sri Lanka's finest wedding photography — island-wide coverage from Colombo and Kandy to Galle, Ella, and beyond.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [menu, shutter, customerSession] = await Promise.all([
    getSingletonBlock("menu"),
    getShutterSettings(),
    getCustomerSession(),
  ]);

  let customerName: string | null = null;
  if (customerSession) {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT name FROM customers WHERE id = :id LIMIT 1`,
      { id: customerSession.id }
    );
    const row = (rows as { name: string }[])[0];
    customerName = row?.name || customerSession.email;
  }

  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-black focus:outline-none"
        >
          Skip to main content
        </a>
        <ScrollSetup />
        <HomeHeader menuBackground={menu.image} customerName={customerName} />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <PageTransition>{children}</PageTransition>
        </main>
        <HomeFooter
          shutterContact={{
            phone: shutter.shutter_phone,
            email: shutter.shutter_email,
            address: shutter.shutter_address,
          }}
        />
      </body>
    </html>
  );
}
