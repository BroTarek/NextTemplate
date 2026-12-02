/**
 * Type-safe i18n: `t("Users.count")` autocompletes, and a typo or a missing
 * ICU argument (`t("Users.count")` without `{ count }`) is a compile error.
 */
import type { routing } from "@/i18n/routing";
import type { formats } from "@/i18n/request";
import type messages from "./messages/en.json";

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
    Formats: typeof formats;
  }
}
