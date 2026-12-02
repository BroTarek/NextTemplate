/**
 * Typed API client generated from the .NET OpenAPI spec (openapi-fetch)
 * =====================================================================
 *
 *   const { data, error } = await api.GET("/users/{id}", { params: { path: { id } } });
 *                ^? UserDtoApiResponse        ^? ValidationProblemDetails | undefined
 *
 * Paths, params, bodies and responses are all checked against lib/api/schema.d.ts.
 * If .NET renames a field and you regenerate, every broken call site turns red.
 *
 * Compared with the hand-written axios layer (external_api/): no manual types
 * like JobField to keep in sync, ~6 KB instead of axios' ~13 KB.
 * Both clients share the same CSRF, correlation and refresh logic.
 */
import createClient, { type Middleware } from "openapi-fetch";
import { CSRF_HEADER, getCsrfTokenFromDocument } from "@/lib/security/csrf";
import { CORRELATION_HEADER, newCorrelationId } from "@/lib/observability/correlation";
import { redirectToLogin, refreshSession } from "@/lib/auth/refresh-client";
import { ApiEnvelopeError, type ApiResponse } from "./envelope";
import type { paths } from "./schema";

/** Pin the API version per client; bump deliberately when migrating to v2. */
export const API_VERSION = "1.0";

const commonHeaders: Middleware = {
  onRequest({ request }) {
    request.headers.set("api-version", API_VERSION);
    if (!request.headers.has(CORRELATION_HEADER)) request.headers.set(CORRELATION_HEADER, newCorrelationId());
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      const csrf = getCsrfTokenFromDocument();
      if (csrf) request.headers.set(CSRF_HEADER, csrf);
    }
    return request;
  },
};

/** 401 → refresh once (shared single-flight with axios) → replay the request. */
const refreshOn401: Middleware = {
  async onResponse({ request, response }) {
    if (response.status !== 401 || request.headers.has("x-retried")) return response;
    if (!(await refreshSession())) {
      redirectToLogin("expired");
      return response;
    }
    const retry = new Request(request, { headers: new Headers(request.headers) });
    retry.headers.set("x-retried", "1");
    return fetch(retry);
  },
};

/** Warn in dev when .NET marks an endpoint deprecated (RFC 8594 Sunset / Deprecation headers). */
const deprecationWarnings: Middleware = {
  onResponse({ request, response }) {
    const sunset = response.headers.get("sunset") ?? response.headers.get("deprecation");
    if (sunset && process.env.NODE_ENV !== "production") {
      console.warn(`[api] ${request.method} ${new URL(request.url).pathname} is deprecated (sunset: ${sunset})`);
    }
    return response;
  },
};

export const api = createClient<paths>({ baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "/api/bff", credentials: "same-origin" });
api.use(commonHeaders, refreshOn401, deprecationWarnings);

/**
 * Unwrap openapi-fetch's `{ data, error, response }` + our envelope in one step:
 *   const users = await unwrapApi(api.GET("/users", { params: { query: { page: 1 } } }));
 */
export async function unwrapApi<T>(
  call: Promise<{ data?: ApiResponse<T>; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await call;
  if (error || !data?.success || data.data === null) {
    const problem = (error ?? data) as { message?: string; title?: string; errors?: Record<string, string[]>; traceId?: string };
    throw new ApiEnvelopeError(response.status, problem?.message ?? problem?.title ?? "Request failed", problem?.errors, problem?.traceId);
  }
  return data.data;
}
