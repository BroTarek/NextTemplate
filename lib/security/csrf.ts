/**
 * CSRF protection
 * ===============
 *
 * Why it matters: the session lives in a cookie, and browsers attach cookies
 * to cross-site requests. A malicious page could submit a form to our API and
 * the browser would send the user's session along with it.
 *
 * Layers of defence used in this template:
 *
 *  1. SameSite cookies (lib/auth/config.ts)
 *     access_token = SameSite=Lax → not sent on cross-site POST/fetch.
 *     refresh_token = SameSite=Strict + Path=/api/auth → never sent cross-site.
 *
 *  2. Server actions: Next.js already compares the Origin header with the Host
 *     header and rejects mismatches. Nothing to add (keep
 *     `serverActions.allowedOrigins` in next.config.ts tight).
 *
 *  3. Route handlers (app/api/**): NOT protected automatically. Every
 *     state-changing handler calls `assertCsrf(request)`, which enforces:
 *       a) same-origin check on Origin / Sec-Fetch-Site, and
 *       b) the double-submit token: the `csrf_token` cookie (readable by JS)
 *          must equal the `X-CSRF-Token` header. An attacker's page can make
 *          the browser *send* our cookie but cannot *read* it to copy it into
 *          the header.
 *
 *  4. The axios client (external_api/utils/axios.ts) copies the cookie into
 *     the header on every non-GET request automatically.
 */

export const CSRF_COOKIE = "csrf_token";
export const CSRF_HEADER = "x-csrf-token";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export class CsrfError extends Error {
  status = 403;
  constructor(reason: string) {
    super(`CSRF check failed: ${reason}`);
  }
}

/** Random 32-byte token, URL-safe. Works in edge and node runtimes. */
export function generateCsrfToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Constant-time comparison so the token cannot be guessed byte by byte. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function readCookie(request: Request, name: string): string | undefined {
  const cookie = request.headers.get("cookie") ?? "";
  return cookie
    .split(";")
    .map((c) => c.trim().split("="))
    .find(([k]) => k === name)?.[1];
}

/** Throws CsrfError when a state-changing request is not provably same-site. */
export function assertCsrf(request: Request, allowedOrigins: string[] = []): void {
  if (SAFE_METHODS.has(request.method)) return;

  // a) Fetch metadata: modern browsers tell us where the request came from.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    throw new CsrfError(`cross-site request (sec-fetch-site=${site})`);
  }

  // b) Origin must match our own host (or an explicitly allowed origin).
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin) {
    const originHost = new URL(origin).host;
    if (originHost !== host && !allowedOrigins.includes(origin)) {
      throw new CsrfError(`origin ${origin} does not match host ${host}`);
    }
  }

  // c) Double-submit token.
  const cookieToken = readCookie(request, CSRF_COOKIE);
  const headerToken = request.headers.get(CSRF_HEADER);
  if (!cookieToken || !headerToken || !timingSafeEqual(cookieToken, headerToken)) {
    throw new CsrfError("missing or mismatched token");
  }
}

/** Wrap a route handler so CSRF failures become 403 responses. */
export function withCsrf<Ctx>(
  handler: (request: Request, ctx: Ctx) => Promise<Response>,
): (request: Request, ctx: Ctx) => Promise<Response> {
  return async (request, ctx) => {
    try {
      assertCsrf(request);
    } catch (error) {
      if (error instanceof CsrfError) {
        return Response.json({ message: error.message }, { status: 403 });
      }
      throw error;
    }
    return handler(request, ctx);
  };
}

/** Browser side: read the token so it can be echoed in the header. */
export function getCsrfTokenFromDocument(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CSRF_COOKIE}=`))
    ?.split("=")[1];
}
