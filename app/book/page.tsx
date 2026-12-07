import PageHero from "@/components/home/PageHero";
import BookWizard from "@/components/booking/BookWizard";
import { CONTAINER } from "@/components/home/styles";
import { getDepositPercent } from "@/lib/bookings";

export const metadata = { title: "Book" };

export default async function BookPage({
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
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_top,rgba(229,169,60,0.12),transparent_55%)]"
      />
      <PageHero
        eyebrow="Book"
        title="Reserve your date"
        copy={`Pick an open day, refine your package, and pay a ${initialDepositPercent}% deposit. We confirm after a final review.`}
      />
      <div className={`${CONTAINER} relative !pt-4 max-w-4xl pb-24 lg:!pt-6`}>
        <BookWizard
          initialDepositPercent={initialDepositPercent}
          initialPackageId={initialPackageId}
        />
      </div>
    </div>
  );
}
