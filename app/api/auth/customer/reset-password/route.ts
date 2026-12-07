import { NextResponse } from "next/server";
import { z } from "zod";
import type { ResultSetHeader } from "mysql2";
import { getPool } from "@/lib/db";
import { hashPassword } from "@/lib/customer-auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";
import {
  otpMatches,
  readLoginOtpChallenge,
} from "@/lib/login-otp";

const schema = z.object({
  challenge: z.string().min(20).max(4000),
  otp: z.string().regex(/^\d{6}$/),
  password: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`cust-reset:${ip}`, 12, 15 * 60 * 1000);
  if (!limited.ok) {
    return jsonError("Too many reset attempts. Try again later.", 429, {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  try {
    const body = schema.parse(await request.json());
    const challenge = await readLoginOtpChallenge(
      body.challenge,
      "password_reset"
    );
    if (!challenge || challenge.role !== "customer") {
      return jsonError("Reset code expired. Request a new one.", 401, {
        code: "INVALID_CHALLENGE",
      });
    }
    if (!otpMatches(body.otp, challenge.otpHash)) {
      return jsonError("Invalid reset code", 401, { code: "INVALID_OTP" });
    }
    if (!challenge.customerId) {
      return jsonError("Reset code expired. Request a new one.", 401);
    }

    const passwordHash = await hashPassword(body.password);
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE customers
       SET password_hash = :password_hash
       WHERE id = :id AND email = :email`,
      {
        password_hash: passwordHash,
        id: challenge.customerId,
        email: challenge.email,
      }
    );

    if (!result.affectedRows) {
      return jsonError("Account not found", 404);
    }

    return NextResponse.json({
      ok: true,
      message: "Password updated. You can sign in now.",
    });
  } catch (err) {
    return handleRouteError(err, "Could not reset password");
  }
}
