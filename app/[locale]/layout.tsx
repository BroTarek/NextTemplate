import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

/**
 * Locale segment layout. The <html lang dir> lives in app/layout.tsx (which
 * reads the same locale through getLocale()); this layout only validates the
 * segment and enables static rendering for each locale.
 */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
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
