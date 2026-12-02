"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { openConsentPreferences } from "@/lib/privacy/consent";

/** Links that must be reachable from every page: privacy, accessibility, cookie choices. */
export function LegalFooter() {
  const t = useTranslations("Legal");
  const privacy = useTranslations("Privacy");
  return (
    <footer className="mt-auto border-t px-4 py-4 text-sm text-muted-foreground">
      <nav aria-label="Legal" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2">
        <Link href="/privacy" className="hover:text-foreground">{t("privacyPolicy")}</Link>
        <Link href="/accessibility" className="hover:text-foreground">{t("accessibilityStatement")}</Link>
        {/* A button, not a link: it opens a dialog rather than navigating. */}
        <button type="button" onClick={openConsentPreferences} className="hover:text-foreground">
          {privacy("cookieSettings")}
        </button>
        <span className="ms-auto">© {new Date().getFullYear()} Next Template</span>
      </nav>
    </footer>
  );
}
