import { Suspense } from "react";
import BookingsManager from "@/components/admin/BookingsManager";

export const metadata = { title: "Bookings · Admin" };

export default function AdminBookingsPage() {
  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-6">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
          Operations
        </p>
        <h1 className="mt-2 font-display text-3xl font-light">Bookings</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#8E8E93]">
          Review each order by shoot date, customer, and payment — then approve
          or decline after deposit.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-[#8E8E93]">Loading…</p>}>
        <BookingsManager />
      </Suspense>
    </div>
  );
}
