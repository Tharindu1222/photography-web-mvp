import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/db";
import {
  createCustomerSessionToken,
  setCustomerSessionCookie,
  verifyPassword,
} from "@/lib/customer-auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";

const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`cust-login:${ip}`, 12, 15 * 60 * 1000);
  if (!limited.ok) {
    return jsonError("Too many login attempts. Try again later.", 429, {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  try {
    const body = schema.parse(await request.json());
    const email = body.email.toLowerCase();
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, name, email, password_hash, phone FROM customers
       WHERE email = :email LIMIT 1`,
      { email }
    );
    const customers = rows as Array<{
      id: number;
      name: string;
      email: string;
      password_hash: string;
      phone: string;
    }>;
    const customer = customers[0];
    if (!customer) return jsonError("Invalid credentials", 401);

    const ok = await verifyPassword(body.password, customer.password_hash);
    if (!ok) return jsonError("Invalid credentials", 401);

    const token = await createCustomerSessionToken(customer.id, customer.email);
    await setCustomerSessionCookie(token);

    return NextResponse.json({
      ok: true,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
    });
  } catch (err) {
    return handleRouteError(err, "Login failed");
  }
}
