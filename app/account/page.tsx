import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import { getCustomerSession } from "@/lib/customer-auth";
import { getPool } from "@/lib/db";
import {
  mapBookingRow,
  remainingBalance,
  type BookingRow,
} from "@/lib/bookings";
import { redirect } from "next/navigation";

export const metadata = { title: "Account" };

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

export default async function AccountHomePage() {
  const session = await getCustomerSession();
  if (!session) redirect("/login");

  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT name FROM customers WHERE id = :id LIMIT 1`,
    { id: session.id }
  );
  const name = (rows as { name: string }[])[0]?.name || session.email;

  const [countRows] = await pool.query(
    `SELECT
       SUM(status = 'deposit_paid') AS deposit_paid,
       SUM(status = 'confirmed') AS confirmed,
       SUM(status = 'declined') AS declined
     FROM bookings WHERE customer_id = :id`,
    { id: session.id }
  );
  const counts = (countRows as Array<Record<string, number>>)[0] || {};

  const [orderRows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, p.name AS package_name
     FROM bookings b
     JOIN packages p ON p.id = b.package_id
     WHERE b.customer_id = :id
       AND b.status IN ('deposit_paid', 'confirmed', 'declined')
     ORDER BY b.created_at DESC
     LIMIT 5`,
    { id: session.id }
  );
  const orders = orderRows.map((r) => mapBookingRow(r as BookingRow));

  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93]">Welcome back, {name}.</p>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Waiting for approval", counts.deposit_paid || 0],
          ["Confirmed", counts.confirmed || 0],
          ["Declined", counts.declined || 0],
        ].map(([label, value]) => (
          <div key={String(label)} className="border border-white/10 p-5">
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
              {label}
            </p>
            <p className="mt-2 font-display text-3xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-[10px] tracking-[0.22em] uppercase text-[#E5A93C]">
            Your orders
          </h2>
          <Link
            href="/account/bookings"
            className="text-[10px] tracking-[0.18em] uppercase text-[#8E8E93] hover:text-white"
          >
            View all
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="border border-white/10 px-4 py-5 text-sm text-[#8E8E93]">
            No paid orders yet. Complete a booking deposit to see your order here.
          </p>
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => {
              const remaining = remainingBalance(
                o.total_amount,
                o.deposit_amount,
                o.status
              );
              return (
                <li key={o.id}>
                  <Link
                    href={`/account/bookings/${o.id}`}
                    className="block border border-white/10 px-4 py-4 transition hover:border-[#E5A93C]/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] tracking-[0.18em] uppercase text-[#8E8E93]">
                          Order #{o.id} · {o.event_date}
                        </p>
                        <p className="mt-1 font-display text-xl text-white">
                          {o.package_name}
                        </p>
                        {o.status === "deposit_paid" && (
                          <p className="mt-2 text-sm text-[#E5A93C]">
                            Waiting for photographer approval
                          </p>
                        )}
                        {o.status === "confirmed" && (
                          <p className="mt-2 text-sm text-emerald-300/90">
                            Booking confirmed
                          </p>
                        )}
                        {o.status === "declined" && (
                          <p className="mt-2 text-sm text-red-300/90">
                            Booking declined
                          </p>
                        )}
                      </div>
                      <div className="text-right text-sm">
                        <p className="text-[#8E8E93]">
                          Package {formatLKR(o.total_amount)}
                        </p>
                        <p className="text-[#E5A93C]">
                          Advance paid {formatLKR(o.deposit_amount)}
                        </p>
                        <p className="mt-1 text-white">
                          Remaining {formatLKR(remaining)}
                        </p>
                      </div>
                    </div>
                    {(o.contact_name || o.event_city) && (
                      <p className="mt-3 text-xs text-[#8E8E93]">
                        {[o.contact_name, o.contact_phone, o.event_city, o.event_province]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/book"
          className="bg-[#E5A93C] px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-black"
        >
          New booking
        </Link>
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
