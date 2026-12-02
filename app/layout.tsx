import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { getDirection } from "@/i18n/routing";
import { TimeZoneSync } from "@/components/i18n/TimeZoneSync";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Next Template", template: "%s · Next Template" },
  description: "Enterprise frontend patterns notebook",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Resolved by next-intl from the URL segment (/ar/...) set up in proxy.ts.
  const locale = await getLocale();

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
        {/* Passes messages, locale, time zone and formats to client components */}
        <NextIntlClientProvider>
          <TimeZoneSync />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
