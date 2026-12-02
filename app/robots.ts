import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/metadata";

/**
 * /robots.txt
 *
 * Staging and preview deployments must NEVER be indexed (duplicate content,
 * leaked unreleased features), so only APP_ENV=production allows crawling.
 * Private areas are disallowed AND marked noindex: robots.txt alone does not
 * remove a URL from results if other sites link to it.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.APP_ENV !== "production") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const privatePaths = ["/dashboard", "/users", "/fields", "/audit", "/admin", "/settings", "/mfa", "/reset-password"];
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/monitoring", "/ingest", ...privatePaths, ...privatePaths.map((p) => `/*${p}`)],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
