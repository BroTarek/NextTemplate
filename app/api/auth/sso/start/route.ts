import { NextResponse, type NextRequest } from "next/server";
import { OIDC_TX_COOKIE, cookieOptions, safeCallbackUrl } from "@/lib/auth/config";
import { buildAuthorizationUrl, randomToken, type OidcTransaction } from "@/lib/auth/oidc";

/** Step 1 of SSO: remember state/nonce/verifier, then send the user to the IdP. */
export async function GET(request: NextRequest) {
  const tx: OidcTransaction = {
    state: randomToken(),
    nonce: randomToken(),
    verifier: randomToken(48),
    callbackUrl: safeCallbackUrl(request.nextUrl.searchParams.get("callbackUrl")),
  };
  const redirectUri = new URL("/api/auth/sso/callback", request.url).toString();
  const response = NextResponse.redirect(await buildAuthorizationUrl(tx, redirectUri));
  response.cookies.set(OIDC_TX_COOKIE, JSON.stringify(tx), cookieOptions.oidc);
  return response;
}
