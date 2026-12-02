/**
 * Correlation IDs
 * ===============
 *
 * One ID follows a user action through every layer:
 *
 *   browser (axios/openapi-fetch)  ─X-Correlation-Id─▶  proxy.ts
 *        ─▶ server component / BFF / server action  ─X-Correlation-Id─▶  .NET API
 *        ─▶ .NET logs (Serilog enricher) and its own downstream calls
 *
 * It is also attached to Sentry events and structured logs, so a support
 * ticket "error at 10:32, id 7f3c…" finds the frontend error, the Next.js log
 * line and the .NET log line in seconds.
 *
 * On .NET, read it with app.Use(...) middleware and push it into Serilog's
 * LogContext ("CorrelationId"); return it in the response header too.
 */
export const CORRELATION_HEADER = "x-correlation-id";

/** Accept an incoming ID only if it looks safe (prevents log injection). */
export function sanitizeCorrelationId(value: string | null | undefined): string | undefined {
  return value && /^[A-Za-z0-9-]{8,64}$/.test(value) ? value : undefined;
}

export function newCorrelationId(): string {
  return crypto.randomUUID();
}

/** Server side: the ID for the current request (set by proxy.ts). */
export async function getCorrelationId(): Promise<string> {
  const { headers } = await import("next/headers");
  return sanitizeCorrelationId((await headers()).get(CORRELATION_HEADER)) ?? newCorrelationId();
}
