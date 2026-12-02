/**
 * Per-request i18n configuration (runs on the server for every request).
 * Registered in next.config.ts through createNextIntlPlugin("./i18n/request.ts").
 */
import { getRequestConfig } from "next-intl/server";
import { hasLocale, type Formats } from "next-intl";
import { cookies } from "next/headers";
import { routing } from "./routing";
import { DEFAULT_TIME_ZONE, TIMEZONE_COOKIE, isValidTimeZone } from "@/lib/i18n/timezone";

/**
 * Named formats, so components say `format.dateTime(d, "short")` instead of
 * repeating option objects everywhere. All dates are stored in UTC and
 * rendered in the user's time zone (see lib/i18n/timezone.ts).
 */
export const formats = {
  dateTime: {
    short: { day: "numeric", month: "short", year: "numeric" },
    long: { dateStyle: "full", timeStyle: "short" },
    time: { hour: "numeric", minute: "2-digit" },
  },
  number: {
    compact: { notation: "compact", maximumFractionDigits: 1 },
    percent: { style: "percent", maximumFractionDigits: 1 },
    egp: { style: "currency", currency: "EGP" },
    usd: { style: "currency", currency: "USD" },
  },
  list: {
    enumeration: { style: "long", type: "conjunction" },
  },
} satisfies Formats;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  // Time zone detected in the browser by <TimeZoneSync /> and stored in a cookie.
  const tzCookie = (await cookies()).get(TIMEZONE_COOKIE)?.value;
  const timeZone = tzCookie && isValidTimeZone(tzCookie) ? tzCookie : DEFAULT_TIME_ZONE;

  const messages = (await import(`../messages/${locale}.json`)).default;
  // The older hand-written dictionaries stay available under the "Legacy" namespace.
  const legacy = (await import(`@/components/dictionaries/${locale}`))[locale];

  return {
    locale,
    messages: { ...messages, Legacy: legacy },
    timeZone,
    now: new Date(),
    formats,
    // Missing keys: report to the console in dev; show the key path in prod
    // rather than crashing the page.
    onError(error) {
      if (process.env.NODE_ENV !== "production") console.error(error);
    },
    getMessageFallback({ namespace, key }) {
      return [namespace, key].filter(Boolean).join(".");
    },
  };
});
