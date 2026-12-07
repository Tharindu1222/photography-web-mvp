import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleRouteError, jsonError } from "@/lib/api";
import {
  createLoginOtpChallenge,
  generateLoginOtp,
  readLoginOtpChallenge,
} from "@/lib/login-otp";
import { deliverLoginOtp } from "@/lib/deliver-login-otp";

const schema = z.object({
  challenge: z.string().min(20).max(4000),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`otp-resend:${ip}`, 10, 15 * 60 * 1000);
  if (!limited.ok) {
    return jsonError("Too many requests. Try again later.", 429, {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  try {
    const body = schema.parse(await request.json());
    const current = await readLoginOtpChallenge(body.challenge);
    if (!current) {
      return jsonError("Code expired. Sign in again.", 401);
    }

    const sendLimited = rateLimit(
      `login-otp-send:${current.email}`,
      5,
      15 * 60 * 1000
    );
    if (!sendLimited.ok) {
      return jsonError("Too many codes sent. Try again later.", 429, {
        retryAfterSec: sendLimited.retryAfterSec,
      });
    }

    const otp = generateLoginOtp();
    const challenge = await createLoginOtpChallenge({
      role: current.role,
      email: current.email,
      customerId: current.customerId,
      phone: current.phone,
      otp,
    });

    const delivery = await deliverLoginOtp({
      email: current.email,
      phone: current.phone,
      name: current.role === "admin" ? "Curator" : undefined,
      otp,
    });

    return NextResponse.json({
      ok: true,
      challenge,
      emailMasked: delivery.emailMasked,
      phoneMasked: delivery.phoneMasked,
      role: current.role,
      otpDelivery: delivery.otpDelivery,
    });
  } catch (err) {
    return handleRouteError(err, "Could not resend code");
  }
}
