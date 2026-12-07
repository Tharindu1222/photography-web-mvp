import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/db";
import {
  createCustomerSessionToken,
  hashPassword,
  setCustomerSessionCookie,
} from "@/lib/customer-auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";
import { sendEmail, welcomeCustomerEmail } from "@/lib/email";

const schema = z.object({
  name: z.string().trim().min(2).max(255),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(200),
  phone: z.string().trim().max(64).optional().default(""),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`cust-register:${ip}`, 8, 15 * 60 * 1000);
  if (!limited.ok) {
    return jsonError("Too many attempts. Try again later.", 429, {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  try {
    const body = schema.parse(await request.json());
    const email = body.email.toLowerCase();
    const pool = getPool();
    const password_hash = await hashPassword(body.password);

    const [result] = await pool.query(
      `INSERT INTO customers (name, email, password_hash, phone)
       VALUES (:name, :email, :password_hash, :phone)`,
      {
        name: body.name,
        email,
        password_hash,
        phone: body.phone,
      }
    );
    const insert = result as { insertId: number };
    const token = await createCustomerSessionToken(insert.insertId, email);
    await setCustomerSessionCookie(token);

    const welcome = welcomeCustomerEmail({ name: body.name });
    welcome.to = email;
    await sendEmail(welcome).catch((err) =>
      console.error("welcome email failed", err)
    );

    return NextResponse.json(
      {
        ok: true,
        customer: {
          id: insert.insertId,
          name: body.name,
          email,
          phone: body.phone,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleRouteError(err, "Registration failed");
  }
}
