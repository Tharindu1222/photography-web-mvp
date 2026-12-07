import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const ADMIN_COOKIE = "vk_admin_session";
const CUSTOMER_COOKIE = "vk_customer_session";
const MIN_JWT_SECRET_LENGTH = 32;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  if (secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters`
    );
  }
  return new TextEncoder().encode(secret);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin/login")) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", "/admin");
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith("/admin")) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
      console.error(
        "JWT_SECRET is missing or too short — blocking admin access"
      );
      const login = new URL("/login", request.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }

    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!token) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }

    try {
      const { payload } = await jwtVerify(token, getSecret());
      if (payload.role !== "admin") {
        throw new Error("invalid role");
      }
      return NextResponse.next();
    } catch {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", pathname);
      const res = NextResponse.redirect(login);
      res.cookies.delete(ADMIN_COOKIE);
      return res;
    }
  }

  if (pathname.startsWith("/account")) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    const token = request.cookies.get(CUSTOMER_COOKIE)?.value;
    if (!token) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
    try {
      const { payload } = await jwtVerify(token, getSecret());
      if (payload.role !== "customer") {
        throw new Error("invalid role");
      }
      return NextResponse.next();
    } catch {
      const res = NextResponse.redirect(new URL("/login", request.url));
      res.cookies.delete(CUSTOMER_COOKIE);
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
