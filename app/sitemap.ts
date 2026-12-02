import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL, localizedPath } from "@/lib/seo/metadata";

/**
 * /sitemap.xml: public pages only, one entry per page and language, each
 * listing all its translations (xhtml:link hreflang), which is how Google
 * prefers multilingual sitemaps.
 *
 * Dynamic public content (e.g. job postings from .NET) would be appended here:
 *   const jobs = await fetch(`${process.env.API_URL}/public/jobs`).then((r) => r.json());
 * Above 50,000 URLs, split with generateSitemaps().
 */
const PUBLIC_PAGES: { path: string; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number; lastModified: string }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1, lastModified: "2026-12-02" },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3, lastModified: "2026-12-02" },
  { path: "/accessibility", changeFrequency: "yearly", priority: 0.3, lastModified: "2026-12-02" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.flatMap((page) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}${localizedPath(page.path, locale)}`,
      lastModified: new Date(page.lastModified),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}${localizedPath(page.path, l)}`])),
      },
    })),
  );
}
