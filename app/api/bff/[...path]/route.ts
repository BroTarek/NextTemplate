/**
 * Backend-for-Frontend proxy: browser → /api/bff/** → .NET /api/**
 * =================================================================
 *
 * Why: the browser never holds the JWT (it is in an httpOnly cookie). Client
 * code (axios / openapi-fetch / TanStack Query) calls /api/bff/fields, and this
 * handler forwards the request to .NET with `Authorization: Bearer <token>`.
 *
 * Extra benefits: no CORS (same origin), the .NET URL stays private, and one
 * place to add CSRF checks, correlation IDs, tenant and API-version headers.
 */
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { ACCESS_COOKIE } from "@/lib/auth/config";
import { assertCsrf, CsrfError } from "@/lib/security/csrf";
import { CORRELATION_HEADER, newCorrelationId, sanitizeCorrelationId } from "@/lib/observability/correlation";

const FORWARDED_REQUEST_HEADERS = ["accept", "content-type", "accept-language", "api-version", "x-tenant-id", "idempotency-key", "if-match"];
const FORWARDED_RESPONSE_HEADERS = ["content-type", "content-disposition", "etag", "retry-after", "x-total-count", "api-supported-versions", CORRELATION_HEADER];

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    assertCsrf(request);
  } catch (e) {
    if (e instanceof CsrfError) return Response.json({ success: false, message: e.message }, { status: 403 });
    throw e;
  }

  const { path } = await params;
  const target = new URL(`${process.env.API_URL}/${path.map(encodeURIComponent).join("/")}`);
  target.search = request.nextUrl.search;

  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set(CORRELATION_HEADER, sanitizeCorrelationId(request.headers.get(CORRELATION_HEADER)) ?? newCorrelationId());
  if (!headers.has("api-version")) headers.set("api-version", process.env.API_VERSION ?? "1.0");
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (token) headers.set("authorization", `Bearer ${token}`);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    // Required by Node fetch when streaming a request body.
    ...(hasBody ? { duplex: "half" } : {}),
    cache: "no-store",
    redirect: "manual",
    signal: request.signal, // client aborted → abort the upstream call too
  } as RequestInit);

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  // Stream the body through (large exports, file downloads) without buffering.
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
