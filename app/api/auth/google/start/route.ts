import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { cookieSecure, getGoogleRedirectUri, googleOAuthConfigured } from "@/lib/env";

const STATE_COOKIE = "vk_google_oauth_state";
const STATE_TTL_SECONDS = 10 * 60;

function loginError(request: Request) {
  return NextResponse.redirect(new URL("/login?error=google", request.url));
}

export async function GET(request: Request) {
  if (!googleOAuthConfigured()) return loginError(request);

  try {
    const state = randomBytes(32).toString("base64url");
    const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizeUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!.trim());
    authorizeUrl.searchParams.set("redirect_uri", getGoogleRedirectUri());
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("scope", "openid email profile");
    authorizeUrl.searchParams.set("state", state);

    const response = NextResponse.redirect(authorizeUrl);
    response.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      secure: cookieSecure(),
      sameSite: "lax",
      path: "/api/auth/google/callback",
      maxAge: STATE_TTL_SECONDS,
    });
    return response;
  } catch (error) {
    console.error("Google OAuth start failed", error);
    return loginError(request);
  }
}
