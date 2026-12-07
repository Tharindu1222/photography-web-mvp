import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import MyDetailsForm from "@/components/account/MyDetailsForm";
import { getCustomerSession } from "@/lib/customer-auth";
import { getPool } from "@/lib/db";

export const metadata = { title: "My details" };

export default async function MyDetailsPage() {
  const session = await getCustomerSession();
  if (!session) redirect("/login");

  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, name, email, phone FROM customers WHERE id = :id LIMIT 1`,
    { id: session.id }
  );
  const customer = rows[0] as
    | { id: number; name: string; email: string; phone: string }
    | undefined;
  if (!customer) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]">
          Profile
        </p>
        <h2 className="mt-1 font-display text-2xl font-light">My details</h2>
        <p className="mt-2 max-w-xl text-sm text-[#8E8E93]">
          Update your account name, contact details, and password.
        </p>
      </div>
      <MyDetailsForm
        customer={{
          id: customer.id,
          name: customer.name || "",
          email: customer.email || "",
          phone: customer.phone || "",
        }}
      />
    </div>
  );
}
