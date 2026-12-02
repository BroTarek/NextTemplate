/**
 * Token refresh endpoint.
 *
 * - POST (from refresh-client.ts after a 401): returns 204 or 401. CSRF-checked.
 * - GET  (from proxy.ts when a page is requested with an expired access token):
 *        refreshes, then redirects back to ?redirect=. Top-level GET navigation,
 *        so the SameSite=Strict refresh cookie is NOT sent if the user arrived
 *        from another site → they simply land on /login (safe default).
 *
 * The refresh cookie has Path=/api/auth, so this is the only route that sees it.
 * .NET rotates the refresh token on every call (old one becomes invalid) and
 * detects reuse of an old token as theft → revokes the whole session family.
 */
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { dotnetFetch } from "@/lib/api/server";
import { REFRESH_COOKIE, safeCallbackUrl } from "@/lib/auth/config";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth/tokens";
import type { AuthTokens } from "@/lib/auth/types";
import { assertCsrf, CsrfError } from "@/lib/security/csrf";
import { logger } from "@/lib/observability/logger";

async function refresh(): Promise<boolean> {
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return false;
  try {
    const tokens = await dotnetFetch<AuthTokens>("/auth/refresh", {
      method: "POST",
      anonymous: true,
      body: { refreshToken },
    });
    await setAuthCookies(tokens);
    return true;
  } catch (error) {
    logger.info("auth.refresh_failed", { error: String(error) });
    await clearAuthCookies();
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
  } catch (e) {
    if (e instanceof CsrfError) return NextResponse.json({ message: e.message }, { status: 403 });
    throw e;
  }
  const ok = await refresh();
  return ok ? new NextResponse(null, { status: 204 }) : NextResponse.json({ message: "Session expired" }, { status: 401 });
}

export async function GET(request: NextRequest) {
  const target = safeCallbackUrl(request.nextUrl.searchParams.get("redirect"));
  const ok = await refresh();
  const url = ok
    ? new URL(target, request.url)
    : new URL(`/login?reason=expired&callbackUrl=${encodeURIComponent(target)}`, request.url);
  return NextResponse.redirect(url);
}
