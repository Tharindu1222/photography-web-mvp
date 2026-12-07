import { createHash, randomInt } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { getJwtSecretBytes } from "@/lib/env";

export type OtpRole = "customer" | "admin";

export type OtpPurpose = "login_otp" | "password_reset";

export type OtpChallengePayload = {
  purpose: OtpPurpose;
  role: OtpRole;
  email: string;
  customerId?: number;
  phone?: string;
  otpHash: string;
};

const OTP_TTL = "10m";

export function generateLoginOtp(): string {
  return String(randomInt(100000, 1000000));
}

export function hashLoginOtp(otp: string): string {
  return createHash("sha256")
    .update(`${otp}:${process.env.JWT_SECRET || ""}`)
    .digest("hex");
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!user || !domain) return email;
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${"*".repeat(Math.max(1, user.length - visible.length))}@${domain}`;
}

export async function createLoginOtpChallenge(input: {
  role: OtpRole;
  email: string;
  customerId?: number;
  phone?: string | null;
  otp: string;
  purpose?: OtpPurpose;
}): Promise<string> {
  const builder = new SignJWT({
    purpose: input.purpose || "login_otp",
    role: input.role,
    email: input.email.toLowerCase(),
    customerId: input.customerId,
    phone: input.phone || undefined,
    otpHash: hashLoginOtp(input.otp),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(OTP_TTL);

  return builder.sign(getJwtSecretBytes());
}

export async function readLoginOtpChallenge(
  token: string,
  expectedPurpose: OtpPurpose = "login_otp"
): Promise<OtpChallengePayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    if (payload.purpose !== expectedPurpose) return null;
    const role = payload.role;
    const email = typeof payload.email === "string" ? payload.email : null;
    const otpHash = typeof payload.otpHash === "string" ? payload.otpHash : null;
    if ((role !== "customer" && role !== "admin") || !email || !otpHash) {
      return null;
    }
    const customerId =
      typeof payload.customerId === "number"
        ? payload.customerId
        : Number(payload.customerId);
    const phone = typeof payload.phone === "string" ? payload.phone : undefined;
    return {
      purpose: expectedPurpose,
      role,
      email,
      otpHash,
      phone,
      customerId:
        Number.isInteger(customerId) && customerId > 0 ? customerId : undefined,
    };
  } catch {
    return null;
  }
}

export function otpMatches(otp: string, otpHash: string): boolean {
  return hashLoginOtp(otp) === otpHash;
}
