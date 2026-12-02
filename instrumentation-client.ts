/**
 * Browser instrumentation (Next 15.3+ convention; replaces sentry.client.config.ts,
 * which Sentry v10 + Turbopack no longer loads).
 * Runs once, before React hydrates.
 */
import * as Sentry from "@sentry/nextjs";
import { registerTrustedTypesPolicy } from "@/lib/security/trusted-types";

// First thing in the browser: every later DOM sink goes through the policy.
registerTrustedTypesPolicy();

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_APP_ENV ?? process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_RELEASE, // set to the git SHA in CI → links errors to commits

  // Performance tracing: 10% of navigations in production.
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
  // Propagate trace headers to OUR backend only (BFF → .NET), never to third parties.
  tracePropagationTargets: [/^\/api\/bff/, /^\/api\/auth/],

  // Session Replay: 10% of sessions, 100% of sessions with an error.
  // The replay integration itself is NOT added here: it is added only after the
  // user consents to "Session replays" (lib/privacy/effects.ts). Error reporting
  // without replays runs under legitimate interest (security, keeping the service
  // working) and contains no recordings of what users see or type.
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  sendDefaultPii: false,

  // Drop noise that is not a bug in our code.
  ignoreErrors: [
    "ResizeObserver loop limit exceeded",
    "Non-Error promise rejection captured",
    /^AbortError/,
    /Loading chunk \d+ failed/, // old tab after a deploy: handled by a reload prompt
  ],
  beforeSend(event) {
    // Never send tokens or cookies, even if they end up in a breadcrumb.
    if (event.request?.cookies) delete event.request.cookies;
    if (event.request?.headers) {
      delete event.request.headers.authorization;
      delete event.request.headers.cookie;
    }
    return event;
  },
});

// Lets Sentry measure client-side navigations as transactions.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
