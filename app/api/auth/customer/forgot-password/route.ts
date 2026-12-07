import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";
import {
  createLoginOtpChallenge,
  generateLoginOtp,
  maskEmail,
} from "@/lib/login-otp";
import { passwordResetOtpEmail, sendEmail } from "@/lib/email";
import { normalizeLkPhone } from "@/lib/sms";

const schema = z.object({
  email: z.string().trim().email().max(255),
});

/**
 * Always returns a generic success payload so callers cannot probe emails.
 * When the customer exists, emails a password-reset OTP + challenge token.
 */
export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`cust-forgot:${ip}`, 8, 15 * 60 * 1000);
  if (!limited.ok) {
    return jsonError("Too many reset requests. Try again later.", 429, {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  try {
    const body = schema.parse(await request.json());
    const email = body.email.toLowerCase();
    const emailLimited = rateLimit(`cust-forgot-email:${email}`, 5, 15 * 60 * 1000);
    if (!emailLimited.ok) {
      return jsonError("Too many codes sent to this email. Try again later.", 429, {
        retryAfterSec: emailLimited.retryAfterSec,
      });
    }

    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, email, phone FROM customers WHERE email = :email LIMIT 1`,
      { email }
    );
    const customer = rows[0] as
      | { id: number; name: string; email: string; phone: string }
      | undefined;

    if (!customer) {
      return NextResponse.json({
        ok: true,
        sent: false,
        emailMasked: maskEmail(email),
        message:
          "If that email is registered, a reset code has been sent.",
      });
    }

    const otp = generateLoginOtp();
    const phone94 = normalizeLkPhone(customer.phone || "");
    const challenge = await createLoginOtpChallenge({
      role: "customer",
      email: customer.email,
      customerId: customer.id,
      phone: phone94,
      otp,
      purpose: "password_reset",
    });

    const mail = passwordResetOtpEmail({ name: customer.name, otp });
    mail.to = customer.email;
    const sent = await sendEmail(mail);

    return NextResponse.json({
      ok: true,
      sent: true,
      challenge,
      emailMasked: maskEmail(customer.email),
      otpDelivery: sent.via === "console" ? "console" : "email",
      message:
        "If that email is registered, a reset code has been sent.",
    });
  } catch (err) {
    return handleRouteError(err, "Could not start password reset");
  }
}
