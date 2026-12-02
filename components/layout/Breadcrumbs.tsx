"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV_ITEMS } from "./nav-items";

/**
 * Breadcrumbs derived from the URL: /users/42/edit → Home › Users › 42 › edit.
 * Known segments are translated; IDs are shown as-is (pages can pass a nicer
 * label for the last crumb, e.g. the user's name).
 *
 * Accessibility: <nav aria-label="Breadcrumb"> + ordered list, current page
 * marked with aria-current="page", separators hidden from screen readers.
 */
export function Breadcrumbs({ currentLabel }: { currentLabel?: string }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const labelFor = (segment: string, href: string, isLast: boolean) => {
    if (isLast && currentLabel) return currentLabel;
    const item = NAV_ITEMS.find((i) => i.href === href);
    return item ? t(item.labelKey) : decodeURIComponent(segment);
  };

  return (
    <nav aria-label={t("breadcrumb")}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <li>
          <Link href="/" className="hover:text-foreground">{t("home")}</Link>
        </li>
        {segments.map((segment, index) => {
          const href = `/${segments.slice(0, index + 1).join("/")}`;
          const isLast = index === segments.length - 1;
          return (
            <li key={href} className="flex items-center gap-1">
              <span aria-hidden="true" className="rtl:rotate-180">›</span>
              {isLast ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {labelFor(segment, href, true)}
                </span>
              ) : (
                <Link href={href} className="hover:text-foreground">{labelFor(segment, href, false)}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
