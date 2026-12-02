import { NextResponse, type NextRequest } from "next/server";
import { dotnetFetch } from "@/lib/api/server";
import { OIDC_TX_COOKIE, cookieOptions } from "@/lib/auth/config";
import { exchangeCode, verifyIdToken, type OidcTransaction } from "@/lib/auth/oidc";
import { setAuthCookies } from "@/lib/auth/tokens";
import type { AuthTokens } from "@/lib/auth/types";
import { logger } from "@/lib/observability/logger";

/** Step 3 of SSO: validate, exchange, then trade the IdP identity for app tokens. */
export async function GET(request: NextRequest) {
  const fail = (reason: string) => {
    logger.warn("sso.failed", { reason });
    const res = NextResponse.redirect(new URL("/login?reason=sso", request.url));
    res.cookies.set(OIDC_TX_COOKIE, "", { ...cookieOptions.oidc, maxAge: 0 });
    return res;
  };

  const params = request.nextUrl.searchParams;
  if (params.get("error")) return fail(params.get("error_description") ?? "idp_error");

  const raw = request.cookies.get(OIDC_TX_COOKIE)?.value;
  if (!raw) return fail("missing_transaction");
  const tx = JSON.parse(raw) as OidcTransaction;

  // `state` must match what we generated: otherwise this is a forged callback (login CSRF).
  if (params.get("state") !== tx.state) return fail("state_mismatch");
  const code = params.get("code");
  if (!code) return fail("missing_code");

  try {
    const redirectUri = new URL("/api/auth/sso/callback", request.url).toString();
    const idToken = await exchangeCode(code, tx.verifier, redirectUri);
    await verifyIdToken(idToken, tx.nonce);

    // .NET validates the ID token again, finds or provisions the user, and
    // issues our own access/refresh tokens with our roles.
    const tokens = await dotnetFetch<AuthTokens>("/auth/external", {
      method: "POST",
      anonymous: true,
      body: { provider: "oidc", idToken },
    });
    await setAuthCookies(tokens);
  } catch (error) {
    return fail(String(error));
  }

  const res = NextResponse.redirect(new URL(tx.callbackUrl, request.url));
  res.cookies.set(OIDC_TX_COOKIE, "", { ...cookieOptions.oidc, maxAge: 0 });
  return res;
}
