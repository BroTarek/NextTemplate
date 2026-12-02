"use client";

import { useEffect } from "react";
import { useTimeZone } from "next-intl";
import { useRouter } from "next/navigation";
import { TIMEZONE_COOKIE, browserTimeZone } from "@/lib/i18n/timezone";

/**
 * Tells the server which time zone the user is in.
 *
 * The server cannot know the browser's zone on the first request, so it
 * renders with the default (Africa/Cairo). On mount we read the real zone; if
 * it differs, we store it in a cookie and refresh once so server components
 * re-render dates in the user's local time. Later requests are correct
 * from the first byte.
 */
export function TimeZoneSync() {
  const serverTimeZone = useTimeZone();
  const router = useRouter();

  useEffect(() => {
    const tz = browserTimeZone();
    if (tz && tz !== serverTimeZone) {
      document.cookie = `${TIMEZONE_COOKIE}=${encodeURIComponent(tz)}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    }
  }, [serverTimeZone, router]);

  return null;
}
