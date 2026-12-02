import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import createNextIntlPlugin from "next-intl/plugin";
import bundleAnalyzer from "@next/bundle-analyzer";
import { staticSecurityHeaders } from "./lib/security/csp";

// Validates every environment variable at build time (fails fast on bad config).
import "./env";

const nextConfig: NextConfig = {
  // ── Delivery ──────────────────────────────────────────────────────────────
  // Self-contained server in .next/standalone (≈ 10x smaller Docker image).
  output: "standalone",

  // ── Rendering & caching (Next 16) ────────────────────────────────────────
  // Cache Components: data is dynamic by default; opt INTO caching with
  // "use cache" + cacheLife/cacheTag. Also enables Partial Prerendering:
  // the static shell of each page is prerendered, dynamic holes stream in
  // through <Suspense>.
  cacheComponents: true,
  cacheLife: {
    // Custom profile used by lib/data/*.ts → cacheLife("reference")
    reference: { stale: 300, revalidate: 3600, expire: 86400 },
  },

  // ── Performance ───────────────────────────────────────────────────────────
  // React Compiler auto-memoizes components and hooks (fewer useMemo/useCallback).
  reactCompiler: true,
  experimental: {
    // Tree-shake barrel imports from these packages.
    optimizePackageImports: ["lucide-react", "recharts", "date-fns", "@tanstack/react-table"],
    // Enables forbidden() / unauthorized() (lib/auth/session.ts → app/forbidden.tsx).
    authInterrupts: true,
    serverActions: {
      bodySizeLimit: "2mb",
      // Only our own origins may call server actions (CSRF defence; see lib/security/csrf.ts).
      allowedOrigins: [process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000", `*.${process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000"}`],
    },
  },

  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "via.assets.so", pathname: "/**" }],
  },

  // ── Observability ─────────────────────────────────────────────────────────
  // Product analytics through our own domain so ad-blockers don't drop events
  // (lib/analytics uses api_host "/ingest").
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  skipTrailingSlashRedirect: true, // required by PostHog's API paths

  // ── Security ──────────────────────────────────────────────────────────────
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: staticSecurityHeaders },
      // The service worker must never be cached, or users get stuck on old versions.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// `npm run analyze` → opens treemaps of the client and server bundles.
const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

export default withSentryConfig(withBundleAnalyzer(withNextIntl(nextConfig)), {
  ...(process.env.SENTRY_ORG && { org: process.env.SENTRY_ORG }),
  ...(process.env.SENTRY_PROJECT && { project: process.env.SENTRY_PROJECT }),
  // CI only: uploads source maps
  ...(process.env.SENTRY_AUTH_TOKEN && { authToken: process.env.SENTRY_AUTH_TOKEN }),
  silent: !process.env.CI,
  // Upload source maps to Sentry, then delete them so they are not served publicly.
  sourcemaps: { deleteSourcemapsAfterUpload: true },
  widenClientFileUpload: true,
  // Route browser → Sentry traffic through our domain so ad-blockers don't drop it.
  tunnelRoute: "/monitoring",
  // Strip Sentry debug logging from production bundles.
  bundleSizeOptimizations: { excludeDebugStatements: true },
});
