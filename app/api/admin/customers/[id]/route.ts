import { NextResponse } from "next/server";
import { z } from "zod";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import {
  handleRouteError,
  jsonError,
  parsePositiveIntId,
} from "@/lib/api";
import { readJsonBody } from "@/lib/schemas";

const patchSchema = z.object({
  name: z.string().trim().min(2).max(255).optional(),
  email: z.string().trim().email().max(255).optional(),
  phone: z.string().trim().min(7).max(64).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid id", 400);

    const pool = getPool();
    const [custRows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, email, phone, created_at FROM customers WHERE id = :id LIMIT 1`,
      { id }
    );
    const customer = custRows[0];
    if (!customer) return jsonError("Customer not found", 404);

    const [bookings] = await pool.query<RowDataPacket[]>(
      `SELECT b.id, b.status, b.event_date, b.total_amount, b.deposit_amount,
              p.name AS package_name,
              COALESCE(pay.paid_total, 0) AS paid_total
       FROM bookings b
       JOIN packages p ON p.id = b.package_id
       LEFT JOIN (
         SELECT booking_id, SUM(amount) AS paid_total
         FROM payments
         WHERE status = 'success'
         GROUP BY booking_id
       ) pay ON pay.booking_id = b.id
       WHERE b.customer_id = :id
       ORDER BY b.created_at DESC
       LIMIT 20`,
      { id }
    );

    return NextResponse.json({
      id: Number(customer.id),
      name: String(customer.name || ""),
      email: String(customer.email || ""),
      phone: String(customer.phone || ""),
      created_at: String(customer.created_at || ""),
      bookings: bookings.map((b) => {
        const total = Number(b.total_amount);
        const deposit = Number(b.deposit_amount);
        const paid = Number(b.paid_total || 0);
        const remaining = Math.max(0, Math.round((total - paid) * 100) / 100);
        return {
          id: Number(b.id),
          status: String(b.status),
          event_date: String(b.event_date).slice(0, 10),
          package_name: String(b.package_name || ""),
          total_amount: total,
          deposit_amount: deposit,
          paid_total: paid,
          remaining_balance: remaining,
          fully_paid: remaining <= 0 && paid > 0,
        };
      }),
    });
  } catch (err) {
    return handleRouteError(err, "Could not load customer");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid id", 400);

    const body = patchSchema.parse(await readJsonBody(request));
    const keys = Object.keys(body) as (keyof typeof body)[];
    if (keys.length === 0) return jsonError("No fields to update", 400);

    const pool = getPool();
    const [existing] = await pool.query<RowDataPacket[]>(
      `SELECT id, email FROM customers WHERE id = :id LIMIT 1`,
      { id }
    );
    if (!existing[0]) return jsonError("Customer not found", 404);

    if (body.email) {
      const email = body.email.toLowerCase();
      const [dup] = await pool.query<RowDataPacket[]>(
        `SELECT id FROM customers WHERE email = :email AND id <> :id LIMIT 1`,
        { email, id }
      );
      if (dup[0]) return jsonError("Email is already in use", 409);
    }

    const fields: string[] = [];
    const values: Record<string, string | number> = { id };
    if (body.name !== undefined) {
      fields.push("name = :name");
      values.name = body.name;
    }
    if (body.email !== undefined) {
      fields.push("email = :email");
      values.email = body.email.toLowerCase();
    }
    if (body.phone !== undefined) {
      fields.push("phone = :phone");
      values.phone = body.phone;
    }

    await pool.query(
      `UPDATE customers SET ${fields.join(", ")} WHERE id = :id`,
      values
    );

    const [again] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, email, phone, created_at FROM customers WHERE id = :id LIMIT 1`,
      { id }
    );
    return NextResponse.json(again[0]);
  } catch (err) {
    return handleRouteError(err, "Could not update customer");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid id", 400);

    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM customers WHERE id = :id`,
      { id }
    );
    if (!result.affectedRows) return jsonError("Customer not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not delete customer");
  }
}
