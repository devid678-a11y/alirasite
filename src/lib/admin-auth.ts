import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE_NAME = "alira_admin";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12;

export const adminEnv = (name: string) => process.env[name];

export function safeEqual(a: string, b: string) {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);
  return aBuffer.length === bBuffer.length && timingSafeEqual(aBuffer, bBuffer);
}

export function createAdminSessionSignature() {
  const secret = adminEnv("ADMIN_COOKIE_SECRET");
  if (!secret) return null;
  return createHmac("sha256", secret).update("alira-admin-session").digest("hex");
}

export async function checkAuth(): Promise<boolean> {
  return (await getAdminAuthDiagnostics()).matches;
}

export async function getAdminAuthDiagnostics() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(ADMIN_COOKIE_NAME);
  const expected = createAdminSessionSignature();
  return {
    cookiePresent: Boolean(cookie),
    signatureConfigured: Boolean(expected),
    cookieLength: cookie?.value.length ?? 0,
    signatureLength: expected?.length ?? 0,
    matches: Boolean(cookie && expected && safeEqual(cookie.value, expected)),
  };
}
