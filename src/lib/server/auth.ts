import type { Cookies } from "@sveltejs/kit";
import { APP_PASSWORD } from "$app/env/private";

export const AUTH_COOKIE = "setlist_auth";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

const encoder = new TextEncoder();
let cachedToken: Promise<string> | undefined;

// The cookie holds a token derived from the password, never the password itself.
// Changing APP_PASSWORD changes the token, which logs everyone out.
function token() {
  cachedToken ??= (async () => {
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(APP_PASSWORD),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const sig = await crypto.subtle.sign("HMAC", key, encoder.encode("set-list-maker"));
    return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
  })();
  return cachedToken;
}

// Constant-time comparison so response timing doesn't leak how much of a guess was right.
function safeEqual(a: string, b: string) {
  const bytesA = encoder.encode(a);
  const bytesB = encoder.encode(b);
  let diff = bytesA.length ^ bytesB.length;
  for (let i = 0; i < bytesB.length; i++) {
    diff |= (bytesA[i] ?? 0) ^ bytesB[i];
  }
  return diff === 0;
}

export async function isAuthenticated(cookies: Cookies) {
  const value = cookies.get(AUTH_COOKIE);
  return value !== undefined && safeEqual(value, await token());
}

export function checkPassword(password: string) {
  return safeEqual(password, APP_PASSWORD);
}

export async function logIn(cookies: Cookies) {
  cookies.set(AUTH_COOKIE, await token(), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: MAX_AGE_SECONDS,
  });
}

export function logOut(cookies: Cookies) {
  cookies.delete(AUTH_COOKIE, { path: "/" });
}
