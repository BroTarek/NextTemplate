/**
 * Content Security Policy (CSP)
 * =============================
 *
 * A CSP tells the browser which sources may run scripts, load styles, connect
 * to APIs, etc. Even if an attacker injects <script> into the page, the browser
 * refuses to run it because it lacks the per-request nonce.
 *
 * Strategy: nonce + 'strict-dynamic'
 *  - proxy.ts generates a fresh random nonce for every request.
 *  - The nonce goes into the CSP header AND into the `x-nonce` request header.
 *  - Next.js reads the nonce from the CSP header and adds it to its own
 *    <script> tags automatically. Our own <Script> tags read it via
 *    `(await headers()).get("x-nonce")`.
 *  - 'strict-dynamic' lets those trusted scripts load further chunks.
 *
 * Trade-off: a nonce makes every page dynamic (it cannot be cached as static
 * HTML). For fully static marketing pages, use hashes or a looser policy.
 *
 * Roll-out tip: ship it first as `Content-Security-Policy-Report-Only` and
 * watch the reports (sent to Sentry below) before enforcing it.
 */

export function generateNonce(): string {
  return btoa(crypto.randomUUID());
}

interface CspOptions {
  nonce: string;
  isDev: boolean;
  sentryReportUri?: string | undefined;
  apiOrigin?: string | undefined;
}

export function buildCsp({ nonce, isDev, sentryReportUri, apiOrigin }: CspOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      // Fallback allow-list for browsers without 'strict-dynamic' (ignored by modern ones).
      "https://challenges.cloudflare.com",
      // React dev tools / fast refresh need eval in development only.
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    // Tailwind and next/font inject <style>; nonces on styles are not
    // propagated by Next yet, so styles stay 'unsafe-inline' (low risk).
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "blob:", "data:", "https://via.assets.so"],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      ...(apiOrigin ? [apiOrigin] : []),
      "https://*.ingest.sentry.io",
      "https://*.posthog.com",
      ...(isDev ? ["ws:"] : ["wss:"]), // WebSocket chat + dev HMR
    ],
    "media-src": ["'self'", "blob:"],
    "worker-src": ["'self'", "blob:"], // service worker (PWA) + MSW
    "frame-src": ["'self'", "blob:", "https://challenges.cloudflare.com"], // PDF viewer, Turnstile
    "frame-ancestors": ["'none'"], // replaces X-Frame-Options: DENY
    "form-action": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
    ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
    ...(sentryReportUri ? { "report-uri": [sentryReportUri] } : {}),
  };

  return Object.entries(directives)
    .map(([key, values]) => [key, ...values].join(" "))
    .join("; ");
}

/**
 * Static security headers that do not depend on the request.
 * Applied in next.config.ts `headers()` so they also cover static files.
 */
export const staticSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Frame-Options", value: "DENY" }, // legacy browsers; CSP frame-ancestors is the modern one
];
