import * as Sentry from "@sentry/nextjs";

/**
 * Server instrumentation: runs once when a Next.js server instance starts.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");

    // Local development without the .NET backend: MSW intercepts server-side
    // fetches too (server components, server actions, the BFF route).
    if (process.env.NEXT_PUBLIC_API_MOCKING === "enabled") {
      const { server } = await import("./mocks/node");
      server.listen({ onUnhandledRequest: "bypass" });
      console.info("[msw] mocking the .NET API on the server");
    }
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

/**
 * Captures errors thrown in server components, route handlers, server actions
 * and proxy.ts, with the route and request context. Without this export,
 * Sentry v8 setups (like the previous one here) missed most server errors.
 */
export const onRequestError = Sentry.captureRequestError;
