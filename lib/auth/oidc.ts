/**
 * Single sign-on with OpenID Connect (Authorization Code + PKCE)
 * ==============================================================
 *
 * Works with Microsoft Entra ID (Azure AD), Google, Okta, Keycloak…: anything
 * that publishes /.well-known/openid-configuration.
 *
 *  1. /api/auth/sso/start      → create state + nonce + PKCE verifier, store them
 *                                in a short-lived httpOnly cookie, redirect to the IdP.
 *  2. IdP login (+ its own MFA) → redirects back with ?code&state.
 *  3. /api/auth/sso/callback   → check state, exchange code + verifier for tokens,
 *                                verify the ID token (signature, iss, aud, nonce),
 *                                then ask .NET to exchange it for OUR app tokens
 *                                (so roles/permissions still come from our API).
 *
 * PKCE protects the code exchange even if the authorization code leaks;
 * `state` prevents login CSRF; `nonce` prevents ID-token replay.
 */
import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";

interface DiscoveryDocument {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
  end_session_endpoint?: string;
}

let discoveryCache: { doc: DiscoveryDocument; at: number } | undefined;

export async function discover(): Promise<DiscoveryDocument> {
  if (discoveryCache && Date.now() - discoveryCache.at < 3600_000) return discoveryCache.doc;
  const res = await fetch(`${process.env.OIDC_ISSUER}/.well-known/openid-configuration`, { cache: "no-store" });
  if (!res.ok) throw new Error(`OIDC discovery failed (${res.status})`);
  const doc = (await res.json()) as DiscoveryDocument;
  discoveryCache = { doc, at: Date.now() };
  return doc;
}

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export function randomToken(bytes = 32): string {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

/** PKCE: challenge = BASE64URL(SHA-256(verifier)) */
export async function pkceChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64url(new Uint8Array(digest));
}

export interface OidcTransaction {
  state: string;
  nonce: string;
  verifier: string;
  callbackUrl: string;
}

export async function buildAuthorizationUrl(tx: OidcTransaction, redirectUri: string): Promise<string> {
  const { authorization_endpoint } = await discover();
  const url = new URL(authorization_endpoint);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: process.env.OIDC_CLIENT_ID!,
    redirect_uri: redirectUri,
    scope: "openid profile email",
    state: tx.state,
    nonce: tx.nonce,
    code_challenge: await pkceChallenge(tx.verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url.toString();
}

export async function exchangeCode(code: string, verifier: string, redirectUri: string): Promise<string> {
  const { token_endpoint } = await discover();
  const res = await fetch(token_endpoint, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: process.env.OIDC_CLIENT_ID!,
      client_secret: process.env.OIDC_CLIENT_SECRET!,
      code_verifier: verifier,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Token exchange failed (${res.status})`);
  const { id_token } = (await res.json()) as { id_token: string };
  return id_token;
}

export async function verifyIdToken(idToken: string, expectedNonce: string) {
  const { issuer, jwks_uri } = await discover();
  const { payload } = await jwtVerify(idToken, createRemoteJWKSet(new URL(jwks_uri)), {
    issuer,
    audience: process.env.OIDC_CLIENT_ID,
  });
  if (payload.nonce !== expectedNonce) throw new Error("OIDC nonce mismatch");
  return payload;
}
