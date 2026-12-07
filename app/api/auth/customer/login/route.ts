import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/db";
import { verifyPassword } from "@/lib/customer-auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";
import {
  createLoginOtpChallenge,
  generateLoginOtp,
} from "@/lib/login-otp";
import { deliverLoginOtp } from "@/lib/deliver-login-otp";
import { normalizeLkPhone } from "@/lib/sms";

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

    const otpLimited = rateLimit(`login-otp-send:${email}`, 5, 15 * 60 * 1000);
    if (!otpLimited.ok) {
      return jsonError("Too many codes sent. Try again later.", 429, {
        retryAfterSec: otpLimited.retryAfterSec,
      });
    }

    const phone94 = normalizeLkPhone(customer.phone || "");
    const otp = generateLoginOtp();
    const challenge = await createLoginOtpChallenge({
      role: "customer",
      email: customer.email,
      customerId: customer.id,
      phone: phone94,
      otp,
    });

    const delivery = await deliverLoginOtp({
      email: customer.email,
      phone: phone94,
      name: customer.name,
      otp,
    });

    return NextResponse.json({
      ok: true,
      requiresOtp: true,
      challenge,
      emailMasked: delivery.emailMasked,
      phoneMasked: delivery.phoneMasked,
      role: "customer",
      otpDelivery: delivery.otpDelivery,
    });
  } catch (err) {
    return handleRouteError(err, "Login failed");
  }
}
