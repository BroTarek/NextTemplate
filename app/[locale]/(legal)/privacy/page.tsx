import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SITE_URL, buildPageMetadata, localizedPath } from "@/lib/seo/metadata";
import { JsonLd, breadcrumbSchema } from "@/components/seo/JsonLd";

const LAST_UPDATED = new Date("2026-12-02T00:00:00Z");

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal" });
  return buildPageMetadata({
    locale: locale as Locale,
    path: "/privacy",
    title: t("privacyPolicy"),
    description: "What personal data we collect, why, how long we keep it, and how to exercise your rights.",
  });
}

/**
 * ⚠️ TEMPLATE. Structure follows GDPR Art. 13/14 information duties and the
 * Egyptian Personal Data Protection Law (No. 151 of 2020). Every [bracketed]
 * value must be completed, and the whole text reviewed by legal counsel,
 * before publishing.
 */
export default async function PrivacyPolicyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  const t = await getTranslations("Legal");
  const format = await getFormatter();

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", url: SITE_URL }, { name: t("privacyPolicy"), url: `${SITE_URL}${localizedPath("/privacy", locale as Locale)}` }])} />
      <h1 className="text-3xl font-bold">{t("privacyPolicy")}</h1>
      <p className="text-sm text-muted-foreground">{t("lastUpdated", { date: format.dateTime(LAST_UPDATED, "short") })}</p>

      <h2>1. Who is responsible</h2>
      <p>
        [Company legal name], [registered address], is the data controller. Data protection officer:
        [name], <a href="mailto:privacy@example.com">privacy@example.com</a>.
      </p>

      <h2>2. What we collect and why</h2>
      <table>
        <thead>
          <tr><th>Data</th><th>Purpose</th><th>Legal basis</th><th>Kept for</th></tr>
        </thead>
        <tbody>
          <tr><td>Name, email, password hash, role</td><td>Providing your account</td><td>Contract</td><td>Account lifetime + 30 days</td></tr>
          <tr><td>Sign-in events, IP address, device type</td><td>Security, fraud and abuse prevention</td><td>Legitimate interest / legal obligation</td><td>[12] months</td></tr>
          <tr><td>Audit log of changes you make</td><td>Accountability, customer audits</td><td>Legitimate interest / contract</td><td>[7] years</td></tr>
          <tr><td>Error reports (no screen recordings)</td><td>Fixing bugs, keeping the service available</td><td>Legitimate interest</td><td>[90] days</td></tr>
          <tr><td>Anonymous usage analytics</td><td>Improving the product</td><td>Consent (Analytics)</td><td>[12] months</td></tr>
          <tr><td>Masked session recordings</td><td>Reproducing bugs</td><td>Consent (Session replays)</td><td>[30] days</td></tr>
        </tbody>
      </table>

      <h2>3. Cookies</h2>
      <p>
        Strictly necessary cookies (sign-in, security, language, your consent choice) are always on.
        Analytics and session replays are off until you allow them. Change your choice any time with
        &ldquo;Cookie settings&rdquo; in the footer or under Settings → Privacy and data.
      </p>

      <h2>4. Who we share data with (processors)</h2>
      <ul>
        <li>[Hosting provider, region]: application and database hosting</li>
        <li>Sentry (Functional Software Inc.): error monitoring</li>
        <li>PostHog: product analytics, only with consent</li>
        <li>Cloudflare: bot protection on sign-in and registration forms</li>
        <li>[Email provider]: account and password-reset emails</li>
      </ul>
      <p>We never sell personal data.</p>

      <h2>5. International transfers</h2>
      <p>
        Some processors are located outside [Egypt / the EU]. Transfers rely on [Standard Contractual
        Clauses / adequacy decisions], and, where Egyptian law requires it, the approval of the
        Personal Data Protection Center.
      </p>

      <h2>6. Your rights</h2>
      <ul>
        <li>Access and portability: Settings → Privacy and data → &ldquo;Download my data&rdquo;</li>
        <li>Erasure: Settings → Privacy and data → &ldquo;Delete my account&rdquo;</li>
        <li>Correction: edit your profile, or contact us</li>
        <li>Objection and restriction: contact us</li>
        <li>Withdraw consent at any time: &ldquo;Cookie settings&rdquo;</li>
        <li>
          Complain to a supervisory authority: in Egypt, the Personal Data Protection Center; in the
          EU, your local data protection authority
        </li>
      </ul>
      <p>We answer requests within [30] days.</p>

      <h2>7. Security</h2>
      <p>
        Encryption in transit (TLS) and at rest, httpOnly session cookies, multi-factor authentication,
        role-based access, audit logging, and pseudonymised logs. We notify the competent authority and
        affected users of personal data breaches within the deadlines required by law.
      </p>

      <h2>8. Children</h2>
      <p>The service is not intended for children under [16/18].</p>

      <h2>9. Changes</h2>
      <p>We will announce material changes in the app and ask for consent again where required.</p>
    </>
  );
}
