/**
 * Locale routing (next-intl)
 * ==========================
 *
 * URLs carry the locale so pages are server-rendered in the right language
 * from the first byte (no English flash, shareable links, SEO friendly):
 *
 *   /users        → English (default locale has no prefix: localePrefix "as-needed")
 *   /ar/users     → Arabic, rendered right-to-left
 *   /fr/users     → French
 *
 * The previous approach (components/context/LanguageContext.tsx) stored the
 * language in localStorage, so the server always rendered English and the page
 * switched language only after hydration. It is kept for reference only.
 */
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ar", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  // Remember an explicit choice for a year; otherwise Accept-Language decides.
  localeCookie: { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365 },
});

export type Locale = (typeof routing.locales)[number];

const RTL_LOCALES: ReadonlySet<Locale> = new Set(["ar"]);

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return RTL_LOCALES.has(locale) ? "rtl" : "ltr";
}

/** Locale → BCP 47 tag used by Intl (Egyptian Arabic formats numbers/dates for Egypt). */
export const intlLocale: Record<Locale, string> = {
  en: "en-US",
  ar: "ar-EG",
  fr: "fr-FR",
  es: "es-ES",
};
