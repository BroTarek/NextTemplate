/** Writing and clearing the auth cookies (server only). */
import "server-only";
import { cookies } from "next/headers";
import { CSRF_COOKIE, generateCsrfToken } from "@/lib/security/csrf";
import {
  ACCESS_COOKIE,
  MFA_TICKET_COOKIE,
  REFRESH_COOKIE,
  SESSION_HINT_COOKIE,
  cookieOptions,
} from "./config";
import type { AuthTokens } from "./types";

export async function setAuthCookies(tokens: AuthTokens): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_COOKIE, tokens.accessToken, { ...cookieOptions.access, maxAge: tokens.expiresIn });
  store.set(REFRESH_COOKIE, tokens.refreshToken, cookieOptions.refresh);
  store.set(SESSION_HINT_COOKIE, "1", cookieOptions.hint);
  // Rotate the CSRF token at every login (prevents session fixation of the token).
  store.set(CSRF_COOKIE, generateCsrfToken(), cookieOptions.csrf);
  store.delete(MFA_TICKET_COOKIE);
}

export async function clearAuthCookies(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  // Path-scoped cookies must be deleted with the same path.
  store.set(REFRESH_COOKIE, "", { ...cookieOptions.refresh, maxAge: 0 });
  store.delete(SESSION_HINT_COOKIE);
  store.delete(CSRF_COOKIE);
  store.delete(MFA_TICKET_COOKIE);
}

/** Guests also need a CSRF token (for login-adjacent route handlers). */
export async function ensureCsrfCookie(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CSRF_COOKIE)?.value;
  if (existing) return existing;
  const token = generateCsrfToken();
  store.set(CSRF_COOKIE, token, cookieOptions.csrf);
  return token;
}
