import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Tiny password gate for /letters (the invitation-link builder).
 * The password lives only on the server in LETTERS_PASSWORD (.env.local / host env).
 * After login the browser gets an httpOnly cookie holding an HMAC of the password,
 * so changing the password logs everybody out.
 */
export const COOKIE = "letters_session";
export const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const password = () => process.env.LETTERS_PASSWORD ?? "";

export function sessionToken(pw = password()) {
  return createHmac("sha256", pw).update("keke-adam/letters/v1").digest("base64url");
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isAuthed() {
  if (!password()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  return !!value && safeEqual(value, sessionToken());
}
