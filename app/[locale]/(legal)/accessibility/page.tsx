import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo/metadata";

const LAST_REVIEWED = new Date("2026-12-02T00:00:00Z");

export async function generateMetadata({ params }: PageProps<"/[locale]/accessibility">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal" });
  return buildPageMetadata({
    locale: locale as Locale,
    path: "/accessibility",
    title: t("accessibilityStatement"),
    description: "Our commitment to WCAG 2.2 AA, known limitations, and how to report a barrier.",
  });
}

/**
 * Accessibility statement (structure based on the W3C WAI statement generator
 * and the EU Web Accessibility Directive model). Keep "Known limitations"
 * honest and current: a statement that claims full conformance while known
 * issues exist is worse than none.
 */
export default async function AccessibilityStatementPage() {
  const t = await getTranslations("Legal");
  const format = await getFormatter();
  return (
    <>
      <h1 className="text-3xl font-bold">{t("accessibilityStatement")}</h1>
      <p className="text-sm text-muted-foreground">{t("lastUpdated", { date: format.dateTime(LAST_REVIEWED, "short") })}</p>

      <h2>Our commitment</h2>
      <p>
        We want everyone to be able to use this application, including people who use screen readers,
        keyboard-only navigation, magnification, voice control or right-to-left languages.
      </p>

      <h2>Conformance status</h2>
      <p>
        We aim for <strong>WCAG 2.2 level AA</strong>. The application is currently{" "}
        <strong>partially conformant</strong>: most content meets the standard, with the exceptions below.
      </p>

      <h2>What we do</h2>
      <ul>
        <li>Automated checks (axe) on every component in Storybook and on key pages, in English and Arabic</li>
        <li>Keyboard and screen-reader testing (NVDA, VoiceOver) before major releases</li>
        <li>Accessible patterns: skip link, focus management in dialogs, live announcements, visible focus</li>
        <li>Full right-to-left support for Arabic; respects reduced-motion and dark-mode preferences</li>
      </ul>

      <h2>Known limitations</h2>
      <ul>
        <li>Charts: visual only; the same data is available as tables for screen readers.</li>
        <li>PDF exports in Arabic do not yet contain tagged, right-to-left text. Use the Excel export instead.</li>
        <li>The security check on sign-in forms is provided by Cloudflare; if it ever asks for interaction and you cannot complete it, contact us.</li>
        <li>Some older components (calendar, music player) have not been fully audited yet: [target date].</li>
      </ul>

      <h2>Feedback and contact</h2>
      <p>
        If you hit a barrier, email <a href="mailto:accessibility@example.com">accessibility@example.com</a>.
        We reply within [5] working days and can provide the information in an alternative format.
      </p>

      <h2>Technical details</h2>
      <p>
        Built with HTML, WAI-ARIA, CSS and JavaScript; tested in the latest versions of Chrome, Edge,
        Firefox and Safari, on desktop and mobile. Last assessed on{" "}
        {format.dateTime(LAST_REVIEWED, "short")} by [internal team / external auditor].
      </p>
    </>
  );
}
