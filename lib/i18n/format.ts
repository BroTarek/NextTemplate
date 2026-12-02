/**
 * Intl formatting outside React
 * =============================
 *
 * Inside components use next-intl's `useFormatter()` (client) or
 * `getFormatter()` (server): they already know the locale and time zone.
 *
 * These plain functions are for places without React context: CSV/Excel/PDF
 * exports, emails, chart tick formatters, logs.
 *
 * Never format with string concatenation (`amount + " EGP"`, `d.getMonth()+1`):
 * Intl handles digits (Arabic-Indic ٠١٢), separators (1.234,5 in French),
 * currency placement, calendars and plural rules for you.
 */
import { intlLocale, type Locale } from "@/i18n/routing";

const tag = (locale: Locale) => intlLocale[locale];

export function formatDateTime(
  utcIso: string | Date,
  locale: Locale,
  timeZone: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" },
): string {
  return new Intl.DateTimeFormat(tag(locale), { ...options, timeZone }).format(new Date(utcIso));
}

/** Date-only values ("2026-12-02") are formatted in UTC so they never shift a day. */
export function formatDateOnly(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(tag(locale), { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(tag(locale), options).format(value);
}

export function formatCurrency(amount: number, locale: Locale, currency = "EGP"): string {
  return new Intl.NumberFormat(tag(locale), { style: "currency", currency }).format(amount);
}

export function formatCompact(value: number, locale: Locale): string {
  return new Intl.NumberFormat(tag(locale), { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatPercent(ratio: number, locale: Locale): string {
  return new Intl.NumberFormat(tag(locale), { style: "percent", maximumFractionDigits: 1 }).format(ratio);
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

/** "3 hours ago", "in 2 days", "منذ ٣ ساعات". */
export function formatRelative(utcIso: string | Date, locale: Locale, now = new Date()): string {
  const diffSeconds = (new Date(utcIso).getTime() - now.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(tag(locale), { numeric: "auto" });
  for (const [unit, seconds] of RELATIVE_UNITS) {
    if (Math.abs(diffSeconds) >= seconds || unit === "second") {
      return rtf.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return rtf.format(0, "second");
}

/** ["Ali", "Sara", "Omar"] → "Ali, Sara, and Omar" / "Ali وSara وOmar". */
export function formatList(items: string[], locale: Locale): string {
  return new Intl.ListFormat(tag(locale), { style: "long", type: "conjunction" }).format(items);
}

/** Plural category for a count (Arabic has six: zero, one, two, few, many, other). */
export function pluralCategory(count: number, locale: Locale): Intl.LDMLPluralRule {
  return new Intl.PluralRules(tag(locale)).select(count);
}
