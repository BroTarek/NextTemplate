import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { getDirection, type Locale } from "@/i18n/routing";
import { SITE_NAME } from "@/lib/seo/metadata";

/**
 * Open Graph image generated per locale (1200×630 PNG), shown when a link is
 * shared on WhatsApp, LinkedIn, Slack, X… Next.js adds the og:image and
 * twitter:image tags automatically for every page under app/[locale].
 * Override per page by adding opengraph-image.tsx next to that page.
 */
export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * ImageResponse's built-in font has no Arabic glyphs (text would render as
 * empty boxes). Download just the glyphs we need from Google Fonts as TTF.
 */
async function loadFont(family: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@700&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null; // fall back to the default font rather than failing the image
  }
}

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Common" });
  const title = t("appName");
  const tagline = "Enterprise frontend patterns · Next.js · .NET";
  const rtl = getDirection(locale) === "rtl";

  // Satori falls back across every font it is given: Latin glyphs from Inter,
  // Arabic glyphs from Noto Sans Arabic.
  const [latin, arabic] = await Promise.all([
    loadFont("Inter", `${title}${tagline}`),
    rtl ? loadFont("Noto+Sans+Arabic", title) : Promise.resolve(null),
  ]);
  const fonts = [
    ...(latin ? [{ name: "OgLatin", data: latin, weight: 700 as const, style: "normal" as const }] : []),
    ...(arabic ? [{ name: "OgArabic", data: arabic, weight: 700 as const, style: "normal" as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: rtl ? "flex-end" : "flex-start",
          padding: 80,
          background: "linear-gradient(135deg, #312e81 0%, #4f46e5 60%, #7c3aed 100%)",
          color: "white",
          fontFamily: fonts.length ? "OgLatin, OgArabic" : "sans-serif",
        }}
      >
        <div style={{ fontSize: 80, fontWeight: 700, direction: rtl ? "rtl" : "ltr" }}>{title}</div>
        <div style={{ fontSize: 36, opacity: 0.85, marginTop: 24 }}>{tagline}</div>
      </div>
    ),
    { ...size, ...(fonts.length ? { fonts } : {}) },
  );
}
