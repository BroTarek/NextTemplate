/**
 * proxy.ts (Next 16's new name for middleware.ts)
 * ===============================================
 *
 * Runs before every page request. In order:
 *
 *   1. Correlation ID   reuse the incoming X-Correlation-Id or create one
 *   2. Tenant           resolve the tenant from the subdomain (lib/tenant)
 *   3. Locale           next-intl: detect language, redirect /→/ar if needed
 *   4. Auth gate        verify the JWT; protected routes need a session AND
 *                       a minimum role; guest-only pages bounce signed-in users
 *   5. CSP              fresh nonce per request + security headers
 *
 * Data flows to server components through REQUEST headers
 * (x-nonce, x-correlation-id, x-pathname, x-tenant-id), read with headers().
 *
 * What proxy is NOT: the only authorization check. It runs on the route, not
 * on the data. Server actions, route handlers and .NET must check again
 * (Next.js CVE-2025-29927 bypassed middleware with a crafted header).
 */
import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing, type Locale } from "@/i18n/routing";
import {
  GUEST_ONLY_ROUTES,
  LOGIN_PATH,
  PROTECTED_ROUTES,
  SESSION_HINT_COOKIE,
  ACCESS_COOKIE,
  DEFAULT_REDIRECT,
} from "@/lib/auth/config";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { hasRole } from "@/lib/authz/rbac";
import { buildCsp, generateNonce } from "@/lib/security/csp";
import { trustedTypesCspDirectives } from "@/lib/security/trusted-types";
import { CORRELATION_HEADER, newCorrelationId, sanitizeCorrelationId } from "@/lib/observability/correlation";
import { resolveTenant, TENANT_HEADER } from "@/lib/tenant/resolve";

const handleI18nRouting = createIntlMiddleware(routing);

/** "/ar/users/5" → { locale: "ar", path: "/users/5" } */
function splitLocale(pathname: string): { locale: Locale; path: string } {
  const [, first, ...rest] = pathname.split("/");
  if ((routing.locales as readonly string[]).includes(first)) {
    return { locale: first as Locale, path: `/${rest.join("/")}` };
  }
  return { locale: routing.defaultLocale, path: pathname };
}

const localized = (locale: Locale, path: string) =>
  locale === routing.defaultLocale ? path : `/${locale}${path === "/" ? "" : path}`;

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale, path } = splitLocale(pathname);

  // ── 1 & 2: request headers for server components ──────────────────────────
  const correlationId = sanitizeCorrelationId(request.headers.get(CORRELATION_HEADER)) ?? newCorrelationId();
  const nonce = generateNonce();
  const tenant = resolveTenant(request.headers.get("host"));
  const csp = buildCsp({
    nonce,
    isDev: process.env.NODE_ENV === "development",
    sentryReportUri: process.env.SENTRY_CSP_REPORT_URI,
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(CORRELATION_HEADER, correlationId);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-pathname", path + search);
  requestHeaders.set("content-security-policy", csp); // Next reads the nonce from here
  if (tenant) requestHeaders.set(TENANT_HEADER, tenant.id);

  const finalize = (response: NextResponse) => {
    response.headers.set("content-security-policy", csp);
    // Trusted Types: report violations first, enforce later (lib/security/trusted-types.ts).
    response.headers.set(
      "content-security-policy-report-only",
      trustedTypesCspDirectives(process.env.SENTRY_CSP_REPORT_URI),
    );
    response.headers.set(CORRELATION_HEADER, correlationId);
    return response;
  };

  // Unknown subdomain → 404 instead of leaking another tenant's login page.
  if (tenant === null) {
    return finalize(new NextResponse("Unknown tenant", { status: 404 }));
  }

  // ── 4: auth gate (before i18n so we redirect with the right locale) ───────
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  const verified = await verifyAccessToken(token);
  const rule = PROTECTED_ROUTES.find((r) => path === r.prefix || path.startsWith(`${r.prefix}/`));

  if (rule && !verified) {
    // Expired access token but a refresh is possible → refresh, then come back.
    if (request.cookies.get(SESSION_HINT_COOKIE)) {
      const url = new URL("/api/auth/refresh", request.url);
      url.searchParams.set("redirect", pathname + search);
      return finalize(NextResponse.redirect(url));
    }
    const url = new URL(localized(locale, LOGIN_PATH), request.url);
    url.searchParams.set("callbackUrl", pathname + search);
    return finalize(NextResponse.redirect(url));
  }

  if (rule && verified && !hasRole(verified.user.role, rule.role)) {
    // Keep the URL, show the 403 page, send the right status code.
    const url = new URL(`/${locale}/forbidden`, request.url);
    return finalize(NextResponse.rewrite(url, { status: 403, request: { headers: requestHeaders } }));
  }

  if (verified && GUEST_ONLY_ROUTES.some((r) => path.startsWith(r))) {
    return finalize(NextResponse.redirect(new URL(localized(locale, DEFAULT_REDIRECT), request.url)));
  }

  if (verified && tenant && verified.user.tenantId && verified.user.tenantId !== tenant.id) {
    // A token from tenant A must not open tenant B's subdomain.
    return finalize(NextResponse.redirect(new URL(localized(locale, LOGIN_PATH), request.url)));
  }

  // ── 3: locale routing (redirects "/" → "/ar" from cookie/Accept-Language,
  //       rewrites "/users" → "/en/users" internally) ─────────────────────────
  const i18nRequest = new NextRequest(request, { headers: requestHeaders });
  const response = handleI18nRouting(i18nRequest);

  // ── 5: CSP + correlation on the way out ───────────────────────────────────
  return finalize(response);
}

export const config = {
  matcher: [
    // Everything except API routes, Next internals, the service worker,
    // static files and the Sentry tunnel.
    "/((?!api|monitoring|ingest|_next/static|_next/image|_vercel|sw\\.js|mockServiceWorker\\.js|manifest\\.webmanifest|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
