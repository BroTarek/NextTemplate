import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { getDirection } from "@/i18n/routing";
import { getSession } from "@/lib/auth/session";
import { getFlags } from "@/lib/flags/server";
import { getCurrentTenant } from "@/lib/tenant/server";
import { TimeZoneSync } from "@/components/i18n/TimeZoneSync";
import { SkipLink } from "@/components/a11y/SkipLink";
import { LegalFooter } from "@/components/legal/LegalFooter";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Next Template", template: "%s · Next Template" },
  description: "Enterprise frontend patterns notebook",
  applicationName: "Next Template",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Resolved by next-intl from the URL segment (/ar/...) set up in proxy.ts.
  const locale = await getLocale();
  const t = await getTranslations("Common");

  return (
    // `dir` flips the whole layout for Arabic; logical Tailwind classes
    // (ms-/pe-/start-/text-start) then mirror automatically.
    <html
      lang={locale}
      dir={getDirection(locale)}
      suppressHydrationWarning // next-themes sets class="dark" before hydration
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <p role="alert" className="unsupported-browser">{t("unsupportedBrowser")}</p>
        <SkipLink />
        {/* Passes messages, locale, time zone and formats to client components */}
        <NextIntlClientProvider>
          <TimeZoneSync />
          {/* Session, flags, tenant and nonce read request data → dynamic → Suspense
              keeps the rest of every page in the prerendered static shell (PPR). */}
          <Suspense>
            <RequestScopedProviders>{children}</RequestScopedProviders>
          </Suspense>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

async function RequestScopedProviders({ children }: { children: React.ReactNode }) {
  const [session, flags, tenant, h] = await Promise.all([getSession(), getFlags(), getCurrentTenant(), headers()]);
  return (
    <Providers session={session} flags={flags} tenant={tenant} nonce={h.get("x-nonce") ?? undefined}>
      {children}
      <LegalFooter />
    </Providers>
  );
}
