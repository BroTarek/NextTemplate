/**
 * Environment variables, validated once at startup.
 *
 * - `server` values are only readable on the server. Importing one in a client
 *   component throws, so secrets can never leak into the browser bundle.
 * - `client` values must start with NEXT_PUBLIC_ (they are inlined at build time).
 * - next.config.ts imports this file, so a missing or malformed variable fails
 *   `next build` instead of failing at 3 a.m. in production.
 *
 * Usage: `import { env } from "@/env"` then `env.API_URL` (fully typed).
 */
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    APP_ENV: z.enum(["development", "staging", "production"]).default("development"),

    // .NET backend (server-to-server, never exposed to the browser)
    API_URL: z.url(),
    API_VERSION: z.string().default("1.0"),

    // Auth
    JWT_ISSUER: z.string().min(1),
    JWT_AUDIENCE: z.string().min(1),
    JWT_JWKS_URL: z.url().optional(), // RS256 keys published by .NET
    JWT_SECRET: z.string().min(32).optional(), // HS256 fallback for local dev

    // SSO (Microsoft Entra ID / any OIDC provider)
    OIDC_ISSUER: z.url().optional(),
    OIDC_CLIENT_ID: z.string().optional(),
    OIDC_CLIENT_SECRET: z.string().optional(),

    // Observability
    SENTRY_AUTH_TOKEN: z.string().optional(),
    SENTRY_ORG: z.string().optional(),
    SENTRY_PROJECT: z.string().optional(),

    // Bot protection (Cloudflare Turnstile)
    TURNSTILE_SECRET_KEY: z.string().optional(),
    TURNSTILE_EXPECTED_HOSTNAMES: z.string().optional(), // "app.example.com,acme.app.example.com"

    // Privacy: salt for pseudonymising emails in logs (lib/privacy/pii.ts)
    LOG_PSEUDONYM_SALT: z.string().min(16).optional(),

    // Feature flags (JSON served by a flags service or a static file)
    FLAGS_URL: z.url().optional(),

    // Rate limiting (Upstash Redis in production; in-memory fallback locally)
    UPSTASH_REDIS_REST_URL: z.url().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.url(),
    NEXT_PUBLIC_API_URL: z.string().default("/api/bff"),
    NEXT_PUBLIC_SENTRY_DSN: z.url().optional(),
    NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
    NEXT_PUBLIC_POSTHOG_HOST: z.url().default("https://eu.i.posthog.com"),
    NEXT_PUBLIC_API_MOCKING: z.enum(["enabled", "disabled"]).default("disabled"),
    NEXT_PUBLIC_ROOT_DOMAIN: z.string().default("localhost:3000"),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().optional(),
  },
  // Client variables must be listed explicitly so Next.js can inline them.
  experimental__runtimeEnv: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    NEXT_PUBLIC_API_MOCKING: process.env.NEXT_PUBLIC_API_MOCKING,
    NEXT_PUBLIC_ROOT_DOMAIN: process.env.NEXT_PUBLIC_ROOT_DOMAIN,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  },
  // Allow `SKIP_ENV_VALIDATION=1 docker build` where env vars arrive at runtime.
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
