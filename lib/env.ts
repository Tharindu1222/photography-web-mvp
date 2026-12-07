/**
 * Fail-closed env helpers. Never invent secrets for production.
 */

const MIN_JWT_SECRET_LENGTH = 32;

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

export function getJwtSecretBytes(): Uint8Array {
  const secret = requireEnv("JWT_SECRET");
  if (secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters`
    );
  }
  return new TextEncoder().encode(secret);
}

export function isProduction() {
  return process.env.NODE_ENV === "production";
}

/** Cookie Secure flag — false for local http://APP_URL even under npm start. */
export function cookieSecure() {
  const appUrl = process.env.APP_URL || "";
  if (appUrl.startsWith("https://")) return true;
  if (appUrl.startsWith("http://")) return false;
  return isProduction();
}

export function googleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function getGoogleRedirectUri(): string {
  const configured = process.env.GOOGLE_REDIRECT_URI?.trim();
  if (configured) return configured;

  const appUrl = requireEnv("APP_URL").replace(/\/+$/, "");
  return `${appUrl}/api/auth/google/callback`;
}

/** Soft-check Cloudinary; returns missing key names. */
export function missingCloudinaryKeys(): string[] {
  const keys = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ] as const;
  return keys.filter((k) => !process.env[k]);
}
