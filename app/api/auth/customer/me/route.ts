import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { getPool } from "@/lib/db";
import {
  createCustomerSessionToken,
  getCustomerSession,
  hashPassword,
  setCustomerSessionCookie,
  verifyPassword,
} from "@/lib/customer-auth";
import { handleRouteError, jsonError } from "@/lib/api";
import { readJsonBody } from "@/lib/schemas";

const patchSchema = z
  .object({
    name: z.string().trim().min(2).max(255).optional(),
    email: z.string().trim().email().max(255).optional(),
    phone: z.string().trim().min(7).max(64).optional(),
    current_password: z.string().min(8).max(200).optional(),
    new_password: z.string().min(8).max(200).optional(),
  })
  .superRefine((val, ctx) => {
    const changingPassword = Boolean(val.new_password);
    if (changingPassword && !val.current_password) {
      ctx.addIssue({
        code: "custom",
        path: ["current_password"],
        message: "Current password is required to set a new password",
      });
    }
    if (val.current_password && !val.new_password) {
      ctx.addIssue({
        code: "custom",
        path: ["new_password"],
        message: "Enter a new password",
      });
    }
  });

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, name, email, phone, created_at FROM customers
       WHERE id = :id LIMIT 1`,
      { id: session.id }
    );
    const list = rows as Array<{
      id: number;
      name: string;
      email: string;
      phone: string;
      created_at: Date;
    }>;
    if (!list[0]) return jsonError("Unauthorized", 401);
    return NextResponse.json({ customer: list[0] });
  } catch (err) {
    return handleRouteError(err, "Could not load profile");
  }
}

export async function PATCH(request: Request) {
  const session = await getCustomerSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = patchSchema.parse(await readJsonBody(request));
    const keys = Object.keys(body);
    if (keys.length === 0) return jsonError("No fields to update", 400);

    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, email, phone, password_hash FROM customers
       WHERE id = :id LIMIT 1`,
      { id: session.id }
    );
    const customer = rows[0] as
      | {
          id: number;
          name: string;
          email: string;
          phone: string;
          password_hash: string;
        }
      | undefined;
    if (!customer) return jsonError("Unauthorized", 401);

    const fields: string[] = [];
    const values: Record<string, string | number> = { id: session.id };
    let nextEmail = customer.email;

    if (body.name !== undefined) {
      fields.push("name = :name");
      values.name = body.name;
    }
    if (body.phone !== undefined) {
      fields.push("phone = :phone");
      values.phone = body.phone;
    }
    if (body.email !== undefined) {
      const email = body.email.toLowerCase();
      if (email !== customer.email) {
        const [dup] = await pool.query<RowDataPacket[]>(
          `SELECT id FROM customers WHERE email = :email AND id <> :id LIMIT 1`,
          { email, id: session.id }
        );
        if (dup[0]) return jsonError("Email is already in use", 409);
        fields.push("email = :email");
        values.email = email;
        nextEmail = email;
      }
    }

    if (body.new_password) {
      const ok = await verifyPassword(
        body.current_password || "",
        customer.password_hash
      );
      if (!ok) return jsonError("Current password is incorrect", 401);
      fields.push("password_hash = :password_hash");
      values.password_hash = await hashPassword(body.new_password);
    }

    if (fields.length === 0) {
      return NextResponse.json({
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        },
      });
    }

    await pool.query<ResultSetHeader>(
      `UPDATE customers SET ${fields.join(", ")} WHERE id = :id`,
      values
    );

    if (nextEmail !== session.email) {
      const token = await createCustomerSessionToken(session.id, nextEmail);
      await setCustomerSessionCookie(token);
    }

    const [again] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, email, phone, created_at FROM customers
       WHERE id = :id LIMIT 1`,
      { id: session.id }
    );

    return NextResponse.json({ customer: again[0] });
  } catch (err) {
    return handleRouteError(err, "Could not update profile");
  }
}
