import { notFound, redirect } from "next/navigation";
import PrintButton from "@/components/account/PrintButton";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  getBookingById,
  getBookingPaidTotal,
  parseAddonsJson,
  remainingBalance,
} from "@/lib/bookings";

export const metadata = { title: "Invoice" };

function formatLKR(value: number) {
  return `Rs. ${value.toLocaleString("en-LK")}`;
}

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCustomerSession();
  if (!session) redirect("/login");

  const { id: raw } = await params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) notFound();

  const booking = await getBookingById(id);
  if (!booking || booking.customer_id !== session.id) notFound();
  if (
    booking.status === "pending_payment" ||
    booking.status === "cancelled"
  ) {
    redirect("/account/bookings");
  }
  const addons = parseAddonsJson(booking.addons_json);
  const paidTotal = await getBookingPaidTotal(booking.id);
  const remaining = remainingBalance(
    booking.total_amount,
    booking.deposit_amount,
    booking.status,
    paidTotal
  );

  return (
    <div className="mx-auto max-w-2xl bg-white text-black p-8 print:p-0">
      <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-6">
        <div>
          <p className="text-xs tracking-[0.25em] uppercase">Velvet Keepsake</p>
          <h1 className="mt-2 text-3xl font-light">Invoice</h1>
        </div>
        <p className="text-sm">#{booking.id}</p>
      </div>

      <div className="mt-6 space-y-2 text-sm">
        <p>
          <strong>Client:</strong>{" "}
          {booking.contact_name || booking.customer_name} (
          {booking.contact_email || booking.customer_email})
        </p>
        <p>
          <strong>Mobile:</strong> {booking.contact_phone || "—"}
        </p>
        <p>
          <strong>Event date:</strong> {booking.event_date}
        </p>
        <p>
          <strong>Location:</strong>{" "}
          {[booking.event_location, booking.event_city, booking.event_province]
            .filter(Boolean)
            .join(", ")}
        </p>
        <p>
          <strong>Status:</strong> {booking.status.replaceAll("_", " ")}
        </p>
      </div>

      <table className="mt-8 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-black/15">
            <th className="py-2 font-medium">Item</th>
            <th className="py-2 font-medium text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-black/10">
            <td className="py-3">{booking.package_name}</td>
            <td className="py-3 text-right">
              {formatLKR(booking.package_price)}
            </td>
          </tr>
          {addons.map((a) => (
            <tr key={a.id} className="border-b border-black/10">
              <td className="py-3">Add-on: {a.name}</td>
              <td className="py-3 text-right">{formatLKR(a.price)}</td>
            </tr>
          ))}
          {booking.discount_amount > 0 && (
            <tr className="border-b border-black/10">
              <td className="py-3">
                Discount{booking.discount_label ? `: ${booking.discount_label}` : ""}
              </td>
              <td className="py-3 text-right">
                − {formatLKR(booking.discount_amount)}
              </td>
            </tr>
          )}
          <tr className="border-b border-black/15">
            <td className="py-3 font-medium">Total</td>
            <td className="py-3 text-right font-medium">
              {formatLKR(booking.total_amount)}
            </td>
          </tr>
          <tr className="border-b border-black/10">
            <td className="py-3">
              Paid so far · <span className="text-emerald-700">success</span>
            </td>
            <td className="py-3 text-right">{formatLKR(paidTotal)}</td>
          </tr>
          {remaining > 0 ? (
            <tr>
              <td className="py-3">
                Remaining balance ·{" "}
                <span className="text-amber-700">pending</span>
              </td>
              <td className="py-3 text-right">{formatLKR(remaining)}</td>
            </tr>
          ) : (
            <tr>
              <td className="py-3">
                Remaining balance ·{" "}
                <span className="text-emerald-700">paid</span>
              </td>
              <td className="py-3 text-right">{formatLKR(0)}</td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="mt-8 text-xs text-black/60">
        Print this page from your browser for a PDF/paper copy.
      </p>
      <PrintButton />
    </div>
  );
}
