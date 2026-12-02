# Security

| Threat | Defence | Where |
|---|---|---|
| XSS (injected scripts) | CSP with per-request nonce + `strict-dynamic` | `lib/security/csp.ts`, `proxy.ts` |
| DOM XSS (`innerHTML`, `script.src`) | **Trusted Types** default policy (report-only → enforce) | `lib/security/trusted-types.ts`, `instrumentation-client.ts` |
| Malicious links / HTML | `safeUrl`, DOMPurify | `lib/security/sanitize.ts` |
| Compromised third-party CDN | **Subresource Integrity** via `<ExternalScript>` + ESLint rule | `components/security/ExternalScript.tsx`, `eslint.config.mjs` |
| CSRF | SameSite cookies, Origin check, double-submit token | `lib/security/csrf.ts` |
| Brute force from one source | Sliding-window rate limits | `lib/security/rate-limit.ts` |
| **Bots, credential stuffing, fake sign-ups** | **Cloudflare Turnstile** on login, register, forgot/reset password | `lib/security/turnstile.ts`, `components/security/Turnstile.tsx` |
| Account enumeration | Same message for wrong email/password; forgot-password always "sent" | `lib/auth/actions.ts` |
| Open redirects | `safeCallbackUrl` | `lib/auth/config.ts` |
| Token theft | httpOnly cookies, BFF, refresh rotation | `docs/auth.md` |
| Secrets in the browser bundle | `server-only`, `env.ts` client/server split | `lib/**/server.ts`, `env.ts` |
| Clickjacking | `frame-ancestors 'none'`, `X-Frame-Options` | `lib/security/csp.ts` |
| PII leaking into logs | pseudonymised emails, truncated IPs | `lib/privacy/pii.ts` |

## Bot protection: layered

```
request ──▶ rate limit (per IP / per email) ──▶ Turnstile verify ──▶ .NET (password hash, email)
              cheap, stops one noisy client       stops distributed bots    expensive work last
```

- Verification is **server-side** in the server action. The widget alone proves nothing.
- `action` is checked, so a token solved on /register cannot be replayed on /login.
- Production **fails closed** if the secret is missing or Cloudflare is unreachable.
- Accessibility: Turnstile has no visual puzzles; when interaction is needed it is a single
  keyboard-accessible checkbox, and its language follows the app locale.
- Swap for hCaptcha by changing the verify URL and the widget script; the interfaces stay the same.

## Third-party scripts

| Script | Pinned with SRI? | Why / mitigation |
|---|---|---|
| Next.js bundles, PostHog, Sentry | not needed | bundled from npm, served from our origin, pinned by `package-lock.json`, CSP nonce |
| Cloudflare Turnstile `api.js` | ❌ cannot | Cloudflare updates it continuously and forbids pinning; allowed only via CSP `strict-dynamic` + `frame-src`, and the Trusted Types script-URL allow-list |
| Any CDN library you add | ✅ required | `<ExternalScript src="…@x.y.z/…" integrity="sha384-…">`; ESLint fails otherwise |

Generate a hash: `curl -s URL | openssl dgst -sha384 -binary | openssl base64 -A`.

## Trusted Types roll-out

1. Now: `Content-Security-Policy-Report-Only: require-trusted-types-for 'script'` (proxy.ts).
2. Watch the reports in Sentry for a few weeks; fix or wrap each reported sink.
3. Move the directives into the enforced CSP in `lib/security/csp.ts`.
