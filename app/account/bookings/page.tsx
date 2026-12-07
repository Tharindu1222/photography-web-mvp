import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/customer-auth";
import { getPool } from "@/lib/db";
import {
  mapBookingRow,
  remainingBalance,
  type BookingRow,
} from "@/lib/bookings";

export const metadata = { title: "My bookings" };

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

export default async function MyBookingsPage() {
  const session = await getCustomerSession();
  if (!session) redirect("/login");

  const pool = getPool();
  // Only show orders after deposit is completed (PayHere success).
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, p.name AS package_name,
            COALESCE((
              SELECT SUM(pay.amount) FROM payments pay
              WHERE pay.booking_id = b.id AND pay.status = 'success'
            ), 0) AS paid_total
     FROM bookings b
     JOIN packages p ON p.id = b.package_id
     WHERE b.customer_id = :customer_id
       AND b.status IN ('deposit_paid', 'confirmed', 'completed', 'declined')
     ORDER BY b.created_at DESC`,
    { customer_id: session.id }
  );
  const bookings = rows.map((r) => ({
    ...mapBookingRow(r as BookingRow),
    paid_total: Number(r.paid_total || 0),
  }));

  return (
    <div className="space-y-4">
      {bookings.length === 0 ? (
        <p className="text-[#8E8E93]">
          No bookings yet.{" "}
          <Link href="/book" className="text-[#E5A93C] underline">
            Start one
          </Link>
          .
        </p>
      ) : (
        bookings.map((b) => {
          const remaining = remainingBalance(
            b.total_amount,
            b.deposit_amount,
            b.status,
            b.paid_total
          );
          return (
            <Link
              key={b.id}
              href={`/account/bookings/${b.id}`}
              className="block border border-white/10 px-5 py-4 transition hover:border-[#E5A93C]/50"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
                    Order #{b.id} · {b.event_date}
                  </p>
                  <p className="mt-1 font-display text-xl">{b.package_name}</p>
                  <p className="mt-1 text-sm text-[#E5A93C]">
                    {b.status === "deposit_paid"
                      ? "Waiting for photographer approval"
                      : b.status.replaceAll("_", " ")}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p>Package {formatLKR(b.total_amount)}</p>
                  <p className="text-[#E5A93C]">
                    Advance {formatLKR(b.deposit_amount)}
                  </p>
                  <p className="mt-1">Remaining {formatLKR(remaining)}</p>
                </div>
              </div>
            </Link>
          );
        })
      )}
    </div>
  );
}
