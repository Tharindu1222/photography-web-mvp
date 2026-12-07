import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cookieSecure, getJwtSecretBytes } from "@/lib/env";
import { hashPassword, verifyPassword } from "@/lib/auth";

const COOKIE_NAME = "vk_customer_session";

export type CustomerSession = {
  id: number;
  email: string;
  role: "customer";
};

export { hashPassword, verifyPassword };

export async function createCustomerSessionToken(
  id: number,
  email: string
): Promise<string> {
  return new SignJWT({ id, email, role: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretBytes());
}

export async function verifyCustomerSessionToken(
  token: string
): Promise<CustomerSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    const email = typeof payload.email === "string" ? payload.email : null;
    const id = typeof payload.id === "number" ? payload.id : Number(payload.id);
    if (!email || payload.role !== "customer" || !Number.isInteger(id) || id < 1) {
      return null;
    }
    return { id, email, role: "customer" };
  } catch {
    return null;
  }
}

export async function setCustomerSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearCustomerSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyCustomerSessionToken(token);
}

export { COOKIE_NAME as CUSTOMER_COOKIE_NAME };
