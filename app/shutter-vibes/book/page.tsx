import BookWizard from "@/components/booking/BookWizard";
import { CONTAINER } from "@/components/home/styles";
import { getDepositPercent } from "@/lib/bookings";

export const metadata = {
  title: { absolute: "Book · Shutter Vibes" },
  description:
    "Reserve a portrait, event, or brand session. Dates are shared with Velvet Keepsake so the calendar stays conflict-free.",
};

export default async function ShutterBookPage({
  searchParams,
}: {
  searchParams: Promise<{ packageId?: string }>;
}) {
  const [{ packageId: raw }, initialDepositPercent] = await Promise.all([
    searchParams,
    getDepositPercent(),
  ]);
  const parsed = Number(raw);
  const initialPackageId =
    Number.isInteger(parsed) && parsed > 0 ? parsed : null;

  return (
    <div className="relative bg-black text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_top,rgba(245,238,220,0.08),transparent_55%)]"
      />
      <section className="px-6 pt-32 lg:px-12 lg:pt-40">
        <div className="mx-auto max-w-[90rem]">
          <p className="font-body text-[11px] uppercase tracking-[0.3em] text-white/65">
            Book
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-semibold uppercase leading-[0.95] tracking-tight text-[#F5EEDC]">
            Reserve your date
          </h1>
          <p className="mt-4 max-w-2xl font-display text-xl leading-snug text-white/80">
            Same live calendar as Velvet Keepsake — pick an open day, choose a
            session package, and pay a {initialDepositPercent}% deposit.
          </p>
        </div>
      </section>
      <div className={`${CONTAINER} relative !pt-8 max-w-4xl pb-24 lg:!pt-10`}>
        <BookWizard
          initialDepositPercent={initialDepositPercent}
          initialPackageId={initialPackageId}
          brand="shutter"
        />
      </div>
    </div>
  );
}
