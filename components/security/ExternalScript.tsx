import Script, { type ScriptProps } from "next/script";
import { headers } from "next/headers";

/**
 * Subresource Integrity (SRI) for third-party scripts
 * ===================================================
 *
 * If a CDN we load JavaScript from is compromised, the attacker's code runs
 * with full access to our pages (sessions, forms, data). SRI pins the exact
 * file: the browser hashes what it downloaded and refuses to run it unless it
 * matches `integrity`.
 *
 *   <ExternalScript
 *     src="https://cdn.jsdelivr.net/npm/some-widget@2.4.1/dist/widget.min.js"
 *     integrity="sha384-…"   // openssl dgst -sha384 -binary widget.min.js | openssl base64 -A
 *   />
 *
 * Rules (also enforced by an ESLint rule in eslint.config.mjs):
 *  - Every <script src="https://…"> in this repo goes through this component,
 *    with an `integrity` hash and an EXACT version in the URL (never "@latest").
 *  - crossOrigin="anonymous" is required for SRI on cross-origin files.
 *  - Prefer npm packages bundled by Next.js (PostHog, Sentry here): they are
 *    pinned by package-lock.json and never fetched from a third-party CDN.
 *  - Services that forbid pinning (Cloudflare Turnstile, payment SDKs like
 *    Stripe.js) cannot use SRI; they are listed in docs/security.md and
 *    constrained by the CSP and the Trusted Types script-URL allow-list instead.
 *
 * Our OWN bundles don't need SRI: they are served from our origin, and the
 * CSP nonce already proves they came from our server.
 */
export async function ExternalScript({
  src,
  integrity,
  ...props
}: Omit<ScriptProps, "src" | "integrity" | "crossOrigin"> & { src: string; integrity: `sha384-${string}` | `sha512-${string}` }) {
  if (/@latest\b|\/latest\//.test(src)) {
    throw new Error(`ExternalScript: pin an exact version instead of "latest" in ${src}`);
  }
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return <Script src={src} integrity={integrity} crossOrigin="anonymous" referrerPolicy="no-referrer" nonce={nonce} {...props} />;
}
