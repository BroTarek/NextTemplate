import * as Sentry from "@sentry/nextjs";

Sentry.init({
  // Server DSN can be the same project as the browser's.
  dsn: process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.APP_ENV ?? process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_RELEASE,
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
  // Forward structured logs (console.warn/error from lib/observability/logger.ts) to Sentry Logs.
  enableLogs: true,
  integrations: [Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] })],
  sendDefaultPii: false,
});
