import { randomBytes, timingSafeEqual } from "crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { NextRequest, NextResponse } from "next/server";
import {
  createCustomerSessionToken,
  hashPassword,
  setCustomerSessionCookie,
} from "@/lib/customer-auth";
import { getPool } from "@/lib/db";
import {
  getGoogleRedirectUri,
  googleOAuthConfigured,
} from "@/lib/env";

const STATE_COOKIE = "vk_google_oauth_state";

type CustomerRow = RowDataPacket & {
  id: number;
  email: string;
  google_sub: string | null;
};

type GoogleTokenResponse = {
  access_token?: string;
};

type GoogleUserInfo = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
};

function statesMatch(expected: string, received: string): boolean {
  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);
  return (
    expectedBytes.length === receivedBytes.length &&
    timingSafeEqual(expectedBytes, receivedBytes)
  );
}

async function customerBy(
  column: "google_sub" | "email",
  value: string
): Promise<CustomerRow | null> {
  const [rows] = await getPool().query<CustomerRow[]>(
    `SELECT id, email, google_sub FROM customers WHERE ${column} = ? LIMIT 1`,
    [value]
  );
  return rows[0] ?? null;
}

async function resolveExistingCustomer(
  googleSub: string,
  email: string
): Promise<CustomerRow | null> {
  const byGoogle = await customerBy("google_sub", googleSub);
  if (byGoogle) return byGoogle;

  const byEmail = await customerBy("email", email);
  if (!byEmail) return null;
  if (byEmail.google_sub && byEmail.google_sub !== googleSub) {
    throw new Error("Email is already linked to another Google account");
  }

  if (!byEmail.google_sub) {
    await getPool().query<ResultSetHeader>(
      `UPDATE customers
       SET google_sub = ?
       WHERE id = ? AND google_sub IS NULL`,
      [googleSub, byEmail.id]
    );
  }
  return { ...byEmail, google_sub: googleSub };
}

async function findOrCreateCustomer(
  profile: Required<Pick<GoogleUserInfo, "sub" | "email">> & GoogleUserInfo
): Promise<CustomerRow> {
  const email = profile.email.trim().toLowerCase();
  const existing = await resolveExistingCustomer(profile.sub, email);
  if (existing) return existing;

  const name =
    profile.name?.trim().slice(0, 255) ||
    email.split("@")[0].slice(0, 255) ||
    "Customer";
  const randomPassword = randomBytes(48).toString("base64url");
  const passwordHash = await hashPassword(randomPassword);

  try {
    const [result] = await getPool().query<ResultSetHeader>(
      `INSERT INTO customers (name, email, password_hash, phone, google_sub)
       VALUES (?, ?, ?, '', ?)`,
      [name, email, passwordHash, profile.sub]
    );
    return { id: result.insertId, email, google_sub: profile.sub } as CustomerRow;
  } catch (error) {
    const racedCustomer = await resolveExistingCustomer(profile.sub, email);
    if (racedCustomer) return racedCustomer;
    throw error;
  }
}

function errorRedirect(request: Request) {
  return NextResponse.redirect(new URL("/login?error=google", request.url));
}

function clearStateCookie(response: NextResponse) {
  response.cookies.set(STATE_COOKIE, "", {
    httpOnly: true,
    path: "/api/auth/google/callback",
    maxAge: 0,
  });
}

export async function GET(request: NextRequest) {
  const responseOnError = errorRedirect(request);
  clearStateCookie(responseOnError);

  try {
    if (!googleOAuthConfigured()) return responseOnError;

    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const expectedState = request.cookies.get(STATE_COOKIE)?.value;
    if (
      !code ||
      !state ||
      !expectedState ||
      !statesMatch(expectedState, state)
    ) {
      return responseOnError;
    }

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: getGoogleRedirectUri(),
        grant_type: "authorization_code",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!tokenResponse.ok) throw new Error("Google token exchange failed");

    const token = (await tokenResponse.json()) as GoogleTokenResponse;
    if (!token.access_token) throw new Error("Google did not return an access token");

    const userResponse = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${token.access_token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!userResponse.ok) throw new Error("Google userinfo request failed");

    const profile = (await userResponse.json()) as GoogleUserInfo;
    if (
      !profile.sub?.trim() ||
      !profile.email?.trim() ||
      profile.email_verified !== true
    ) {
      throw new Error("Google account has no verified email");
    }

    const customer = await findOrCreateCustomer({
      ...profile,
      sub: profile.sub.trim(),
      email: profile.email.trim(),
    });
    const sessionToken = await createCustomerSessionToken(
      customer.id,
      customer.email
    );
    await setCustomerSessionCookie(sessionToken);

    const response = NextResponse.redirect(new URL("/account", request.url));
    clearStateCookie(response);
    return response;
  } catch (error) {
    console.error("Google OAuth callback failed", error);
    return responseOnError;
  }
}
