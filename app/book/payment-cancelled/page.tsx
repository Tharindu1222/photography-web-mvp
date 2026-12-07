import Link from "next/link";
import PageHero from "@/components/home/PageHero";
import { CONTAINER } from "@/components/home/styles";

export const metadata = { title: "Payment cancelled" };

export default async function PaymentCancelledPage({
  searchParams,
}: {
  searchParams: Promise<{ bookingId?: string }>;
}) {
  const { bookingId } = await searchParams;
  const id = Number(bookingId);

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Payment"
        title="Checkout cancelled"
        copy="No deposit was captured. You can retry payment from your booking page."
      />
      <div className={`${CONTAINER} flex flex-wrap gap-4 pb-24`}>
        {Number.isInteger(id) && id > 0 && (
          <Link
            href={`/book/pay/${id}`}
            className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black"
          >
            Retry payment
          </Link>
        )}
        <Link
          href="/account/bookings"
          className="border border-white/20 px-5 py-3 text-[11px] tracking-[0.2em] uppercase"
        >
          My bookings
        </Link>
      </div>
    </div>
  );
}
