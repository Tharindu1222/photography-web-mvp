import { NextResponse } from "next/server";
import { z } from "zod";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import {
  createCustomerSessionToken,
  setCustomerSessionCookie,
} from "@/lib/customer-auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";
import { otpMatches, readLoginOtpChallenge } from "@/lib/login-otp";

const schema = z.object({
  challenge: z.string().min(20).max(4000),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`otp-verify:${ip}`, 20, 15 * 60 * 1000);
  if (!limited.ok) {
    return jsonError("Too many attempts. Try again later.", 429, {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  try {
    const body = schema.parse(await request.json());
    const challenge = await readLoginOtpChallenge(body.challenge);
    if (!challenge) {
      return jsonError("Code expired. Sign in again.", 401);
    }

    const emailLimited = rateLimit(
      `otp-verify-email:${challenge.email}`,
      8,
      15 * 60 * 1000
    );
    if (!emailLimited.ok) {
      return jsonError("Too many attempts. Try again later.", 429, {
        retryAfterSec: emailLimited.retryAfterSec,
      });
    }

    if (!otpMatches(body.otp, challenge.otpHash)) {
      return jsonError("Invalid code", 401);
    }

    if (challenge.role === "customer") {
      if (!challenge.customerId) {
        return jsonError("Invalid challenge", 401);
      }
      const token = await createCustomerSessionToken(
        challenge.customerId,
        challenge.email
      );
      await setCustomerSessionCookie(token);
      return NextResponse.json({ ok: true, role: "customer" });
    }

    const token = await createSessionToken(challenge.email);
    await setSessionCookie(token);
    return NextResponse.json({ ok: true, role: "admin" });
  } catch (err) {
    return handleRouteError(err, "OTP verification failed");
  }
}
