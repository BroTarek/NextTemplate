"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const LABELS: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
  fr: "Français",
  es: "Español",
};

/**
 * Switches language while staying on the same page.
 * The URL changes (/users → /ar/users), the server re-renders in the new
 * language, and next-intl stores the choice in the NEXT_LOCALE cookie.
 */
export function LocaleSwitcher() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [isPending, startTransition] = useTransition();

  function onChange(next: Locale) {
    startTransition(() => {
      // Dynamic segments (e.g. /users/[id]) must be passed back in.
      // @ts-expect-error -- params always match the current pathname
      router.replace({ pathname, params }, { locale: next });
    });
  }

  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="sr-only">{t("language")}</span>
      <select
        value={locale}
        disabled={isPending}
        onChange={(e) => onChange(e.target.value as Locale)}
        className="rounded-md border border-input bg-background px-2 py-1"
      >
        {routing.locales.map((l) => (
          // `lang` makes screen readers pronounce each name in its own language.
          <option key={l} value={l} lang={l}>
            {LABELS[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
