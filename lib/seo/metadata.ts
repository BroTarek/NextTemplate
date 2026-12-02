/**
 * SEO metadata helpers
 * ====================
 *
 * Only PUBLIC pages are meant to be indexed (home, privacy, accessibility…).
 * Everything behind login is `noindex` (see app/[locale]/(dashboard)/layout.tsx):
 * it is private, and search engines can't log in anyway.
 *
 * For every public page we emit:
 *  - <link rel="canonical">        one URL per content (no ?utm duplicates)
 *  - <link rel="alternate" hreflang> every language version + x-default, so Google
 *                                   shows Arabic users the /ar page and does not treat
 *                                   translations as duplicate content
 *  - Open Graph + Twitter cards     title/description/image for link previews
 *                                   (WhatsApp, LinkedIn, Slack, X…)
 */
import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_NAME = "Next Template";
export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

/** Open Graph locale codes (underscore form) */
const OG_LOCALE: Record<Locale, string> = { en: "en_US", ar: "ar_EG", fr: "fr_FR", es: "es_ES" };

export function localizedPath(path: string, locale: Locale): string {
  return getPathname({ href: path, locale });
}

/** canonical + hreflang alternates for a path that exists in every locale. */
export function alternatesFor(path: string, locale: Locale): Metadata["alternates"] {
  const languages: Record<string, string> = Object.fromEntries(
    routing.locales.map((l) => [l, localizedPath(path, l)]),
  );
  // x-default: what to show when no language matches the searcher (the default locale).
  languages["x-default"] = localizedPath(path, routing.defaultLocale);
  return { canonical: localizedPath(path, locale), languages };
}

interface PageSeo {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  /** Set for pages that must never appear in search results */
  noindex?: boolean;
}

export function buildPageMetadata({ locale, path, title, description, noindex }: PageSeo): Metadata {
  return {
    title,
    description,
    alternates: alternatesFor(path, locale),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: localizedPath(path, locale),
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      // images: provided automatically by app/[locale]/opengraph-image.tsx
    },
    twitter: { card: "summary_large_image", title, description },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
