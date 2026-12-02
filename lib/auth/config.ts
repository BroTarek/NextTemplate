/**
 * Auth cookies
 * ============
 *
 * Tokens NEVER touch JavaScript in the browser (no localStorage): an XSS bug
 * could otherwise steal them. They live in httpOnly cookies, and the browser
 * talks to .NET only through the Next.js BFF (app/api/bff), which attaches
 * `Authorization: Bearer <access token>` on the server.
 *
 * | Cookie        | httpOnly | SameSite | Path       | Lifetime | Purpose                          |
 * |---------------|----------|----------|------------|----------|----------------------------------|
 * | access_token  | yes      | Lax      | /          | 15 min   | JWT checked by proxy + BFF        |
 * | refresh_token | yes      | Strict   | /api/auth  | 7 days   | only sent to the refresh endpoint |
 * | has_session   | yes      | Lax      | /          | 7 days   | tells proxy a refresh is possible |
 * | csrf_token    | NO       | Lax      | /          | session  | double-submit CSRF token          |
 * | mfa_ticket    | yes      | Lax      | /          | 5 min    | pending second factor             |
 *
 * SameSite=Lax still sends the cookie on top-level GET navigations (so links
 * from emails work) but not on cross-site POST/fetch → CSRF defence layer 1.
 * The refresh token is Strict AND path-scoped, so it is sent to exactly one
 * endpoint and never cross-site.
 */
export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
export const SESSION_HINT_COOKIE = "has_session";
export const MFA_TICKET_COOKIE = "mfa_ticket";
export const OIDC_TX_COOKIE = "oidc_tx";

export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const secure = process.env.NODE_ENV === "production";

export const cookieOptions = {
  access: { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: ACCESS_TTL_SECONDS },
  refresh: { httpOnly: true, secure, sameSite: "strict", path: "/api/auth", maxAge: REFRESH_TTL_SECONDS },
  hint: { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: REFRESH_TTL_SECONDS },
  csrf: { httpOnly: false, secure, sameSite: "lax", path: "/" },
  mfa: { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 5 * 60 },
  oidc: { httpOnly: true, secure, sameSite: "lax", path: "/api/auth/sso", maxAge: 10 * 60 },
} as const;

/** Routes and the minimum role they need. Checked in proxy.ts (paths without locale prefix). */
export const PROTECTED_ROUTES: { prefix: string; role: "viewer" | "editor" | "manager" | "admin" }[] = [
  { prefix: "/admin", role: "admin" },
  { prefix: "/audit", role: "manager" },
  { prefix: "/dashboard", role: "viewer" },
  { prefix: "/users", role: "viewer" },
  { prefix: "/fields", role: "viewer" },
  { prefix: "/settings", role: "viewer" },
];

/** Pages only for signed-out visitors. */
export const GUEST_ONLY_ROUTES = ["/login", "/mfa", "/register", "/forgot-password", "/reset-password"];

export const LOGIN_PATH = "/login";
export const DEFAULT_REDIRECT = "/dashboard";

/**
 * Prevent open redirects: `?callbackUrl=https://evil.com` must not send users
 * to another site after login. Only same-site relative paths are allowed.
 */
export function safeCallbackUrl(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return DEFAULT_REDIRECT;
  }
  return value;
}
