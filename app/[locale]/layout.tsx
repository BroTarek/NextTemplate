import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { SITE_NAME, SITE_URL, alternatesFor } from "@/lib/seo/metadata";

/**
 * Locale segment layout. The <html lang dir> lives in app/layout.tsx (which
 * reads the same locale through getLocale()); this layout only validates the
 * segment and enables static rendering for each locale.
 */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Defaults for every page in this locale; pages override title/description/alternates. */
export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return {
    metadataBase: new URL(SITE_URL), // turns relative OG/canonical URLs into absolute ones
    title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
    alternates: alternatesFor("/", locale as Locale),
    openGraph: { siteName: SITE_NAME, type: "website" },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false, email: false }, // iOS: don't auto-link numbers in tables
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // Lets server components below use next-intl without making the page dynamic.
  setRequestLocale(locale);

  return children;
}
