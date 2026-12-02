/**
 * Server-to-server calls from Next.js to the .NET API.
 *
 * Used by server components, server actions and route handlers. It:
 *  - reads the access token from the httpOnly cookie (unless told not to),
 *  - forwards the correlation ID and tenant ID,
 *  - pins the API version (header versioning: `api-version: 1.0`),
 *  - unwraps the ApiResponse<T> envelope or throws ApiEnvelopeError.
 *
 * "server-only" makes importing this file from a client component a build
 * error, so API_URL and tokens cannot leak into the browser bundle.
 */
import "server-only";
import { cookies, headers } from "next/headers";
import { ACCESS_COOKIE } from "@/lib/auth/config";
import { CORRELATION_HEADER, getCorrelationId } from "@/lib/observability/correlation";
import { ApiEnvelopeError, unwrap, type ApiResponse, type Paginated } from "./envelope";

export const API_VERSION_HEADER = "api-version";
export const TENANT_HEADER = "x-tenant-id";

interface DotnetInit extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Skip the Authorization header (login, refresh, public endpoints). */
  anonymous?: boolean;
  /** Use this token instead of the cookie (e.g. right after refresh). */
  accessToken?: string;
  apiVersion?: string;
}

/** Returns the unwrapped `data`. */
export async function dotnetFetch<T>(path: string, init: DotnetInit = {}): Promise<T> {
  const { status, body } = await dotnetRequest<T>(path, init);
  if (status === 204) return undefined as T;
  return unwrap(status, body);
}

/** For list endpoints: keeps the envelope's pagination `meta` next to the items. */
export async function dotnetFetchPaginated<T>(path: string, init: DotnetInit = {}): Promise<Paginated<T>> {
  const { status, body } = await dotnetRequest<T[]>(path, init);
  const items = unwrap(status, body);
  if (!body.meta) throw new ApiEnvelopeError(status, `Expected pagination meta from ${path}`);
  return { items, meta: body.meta };
}

async function dotnetRequest<T>(path: string, init: DotnetInit): Promise<{ status: number; body: ApiResponse<T> }> {
  const { body, anonymous, accessToken, apiVersion, headers: extra, ...rest } = init;
  const cookieStore = await cookies();
  const incoming = await headers();
  const token = accessToken ?? (anonymous ? undefined : cookieStore.get(ACCESS_COOKIE)?.value);

  const requestHeaders = new Headers(extra);
  requestHeaders.set("accept", "application/json");
  requestHeaders.set(API_VERSION_HEADER, apiVersion ?? process.env.API_VERSION ?? "1.0");
  requestHeaders.set(CORRELATION_HEADER, await getCorrelationId());
  const tenant = incoming.get(TENANT_HEADER);
  if (tenant) requestHeaders.set(TENANT_HEADER, tenant);
  if (token) requestHeaders.set("authorization", `Bearer ${token}`);
  if (body !== undefined) requestHeaders.set("content-type", "application/json");

  const res = await fetch(`${process.env.API_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    // Mutations and per-user reads must never be cached across users.
    cache: rest.cache ?? "no-store",
  });

  if (res.status === 204) return { status: 204, body: { success: true, data: null } };

  let json: ApiResponse<T>;
  try {
    json = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new ApiEnvelopeError(res.status, `Non-JSON response from API (${res.status})`);
  }
  // ValidationProblemDetails (no envelope) → normalise.
  if (!("success" in json) && "errors" in (json as object)) {
    const problem = json as unknown as { title?: string; errors: Record<string, string[]>; traceId?: string };
    throw new ApiEnvelopeError(res.status, problem.title ?? "Validation failed", problem.errors, problem.traceId);
  }
  return { status: res.status, body: json };
}
