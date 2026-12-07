import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import {
  createSessionToken,
  setSessionCookie,
  verifyPassword,
  hashPassword,
} from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";
import {
  createLoginOtpChallenge,
  generateLoginOtp,
} from "@/lib/login-otp";
import { deliverLoginOtp } from "@/lib/deliver-login-otp";
import { normalizeLkPhone } from "@/lib/sms";
import { z } from "zod";

const schema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(200),
  bootstrapToken: z.string().min(16).max(200).optional(),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limited.ok) {
    return jsonError("Too many login attempts. Try again later.", 429, {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  try {
    const body = await request.json();
    const { email, password, bootstrapToken } = schema.parse(body);
    const normalizedEmail = email.toLowerCase();
    const pool = getPool();

    const [rows] = await pool.query(
      "SELECT id, email, password_hash FROM admins WHERE email = :email LIMIT 1",
      { email: normalizedEmail }
    );
    const admins = rows as Array<{
      id: number;
      email: string;
      password_hash: string;
    }>;

    let admin = admins[0];
    let bootstrapped = false;

    if (!admin) {
      const [countRows] = await pool.query("SELECT COUNT(*) AS c FROM admins");
      const adminCount = (countRows as { c: number }[])[0]?.c ?? 0;
      const envEmail = process.env.ADMIN_EMAIL;
      const envPassword = process.env.ADMIN_PASSWORD;
      const envBootstrapToken = process.env.ADMIN_BOOTSTRAP_TOKEN;

      const canBootstrap =
        adminCount === 0 &&
        !!envBootstrapToken &&
        !!envEmail &&
        !!envPassword &&
        !!bootstrapToken &&
        bootstrapToken === envBootstrapToken &&
        normalizedEmail === envEmail.toLowerCase() &&
        password === envPassword;

      if (!canBootstrap) {
        return jsonError("Invalid credentials", 401);
      }

      const password_hash = await hashPassword(password);
      const [insertResult] = await pool.query(
        "INSERT INTO admins (email, password_hash) VALUES (:email, :password_hash)",
        { email: normalizedEmail, password_hash }
      );
      const insert = insertResult as { insertId: number };
      admin = { id: insert.insertId, email: normalizedEmail, password_hash };
      bootstrapped = true;
    } else {
      const ok = await verifyPassword(password, admin.password_hash);
      if (!ok) {
        return jsonError("Invalid credentials", 401);
      }
    }

    // First bootstrap creates the admin and signs in immediately.
    if (bootstrapped) {
      const token = await createSessionToken(admin.email);
      await setSessionCookie(token);
      return NextResponse.json({ ok: true });
    }

    const otpLimited = rateLimit(
      `login-otp-send:${admin.email}`,
      5,
      15 * 60 * 1000
    );
    if (!otpLimited.ok) {
      return jsonError("Too many codes sent. Try again later.", 429, {
        retryAfterSec: otpLimited.retryAfterSec,
      });
    }

    const adminPhone = normalizeLkPhone(process.env.ADMIN_OTP_PHONE || "");
    const otp = generateLoginOtp();
    const challenge = await createLoginOtpChallenge({
      role: "admin",
      email: admin.email,
      phone: adminPhone,
      otp,
    });

    const delivery = await deliverLoginOtp({
      email: admin.email,
      phone: adminPhone,
      name: "Curator",
      otp,
    });

    return NextResponse.json({
      ok: true,
      requiresOtp: true,
      challenge,
      emailMasked: delivery.emailMasked,
      phoneMasked: delivery.phoneMasked,
      role: "admin",
      otpDelivery: delivery.otpDelivery,
    });
  } catch (err) {
    return handleRouteError(err, "Login failed");
  }
}
