/**
 * Structured logging (server)
 * ===========================
 *
 * One JSON object per line, so Loki / Datadog / CloudWatch / Azure Monitor can
 * index fields instead of grepping text:
 *
 *   {"level":"warn","msg":"login.failed","time":"…","correlationId":"7f3c…",
 *    "env":"production","service":"next-frontend","email":"a@b.com","ip":"…"}
 *
 * - `msg` is a stable event name ("login.failed"), not a sentence, so you can
 *   count and alert on it.
 * - The correlation ID from proxy.ts is attached automatically when available.
 * - Secrets are redacted by key name before printing.
 * - warn/error also go to Sentry as breadcrumbs (see instrumentation.ts).
 */
type Level = "debug" | "info" | "warn" | "error";
type Fields = Record<string, unknown>;

const LEVEL_ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const MIN_LEVEL: Level = (process.env.LOG_LEVEL as Level) ?? (process.env.NODE_ENV === "production" ? "info" : "debug");
const REDACT = /pass(word)?|token|secret|authorization|cookie|otp|code$/i;

function redact(fields: Fields): Fields {
  return Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [k, REDACT.test(k) ? "[redacted]" : v]),
  );
}

async function correlationId(): Promise<string | undefined> {
  try {
    const { headers } = await import("next/headers");
    return (await headers()).get("x-correlation-id") ?? undefined;
  } catch {
    return undefined; // outside a request (build time, background job)
  }
}

async function write(level: Level, msg: string, fields: Fields = {}) {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[MIN_LEVEL]) return;
  const line = JSON.stringify({
    level,
    msg,
    time: new Date().toISOString(),
    service: "next-frontend",
    env: process.env.APP_ENV ?? process.env.NODE_ENV,
    correlationId: await correlationId(),
    ...redact(fields),
  });
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
}

export const logger = {
  debug: (msg: string, fields?: Fields) => void write("debug", msg, fields),
  info: (msg: string, fields?: Fields) => void write("info", msg, fields),
  warn: (msg: string, fields?: Fields) => void write("warn", msg, fields),
  error: (msg: string, fields?: Fields) => void write("error", msg, fields),
};
