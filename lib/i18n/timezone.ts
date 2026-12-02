/**
 * Time zones
 * ==========
 *
 * The rules this template follows:
 *
 *  1. STORE in UTC. The .NET API sends and receives ISO-8601 strings with a
 *     "Z" or an offset (DateTimeOffset), e.g. "2026-12-02T08:30:00Z".
 *  2. DISPLAY in the viewer's time zone. The browser reports its zone
 *     (Intl.DateTimeFormat().resolvedOptions().timeZone); <TimeZoneSync />
 *     saves it in a cookie so server components render the same local time
 *     as the client (no hydration mismatch).
 *  3. INPUT: an <input type="datetime-local"> value has NO zone. Convert it
 *     with zonedLocalToUtc() before sending it to the API.
 *  4. "Date only" values (birthdays, due dates) are NOT instants. Send them as
 *     "YYYY-MM-DD" (DateOnly in .NET) and never convert them across zones.
 */

export const TIMEZONE_COOKIE = "tz";
export const DEFAULT_TIME_ZONE = "Africa/Cairo";

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** Offset in minutes between UTC and `timeZone` at the given instant. */
function offsetMinutes(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return (asUtc - instant.getTime()) / 60_000;
}

/**
 * "2026-12-02T10:30" typed by a user in Cairo → "2026-12-02T08:30:00.000Z".
 * Handles DST because the offset is computed for that specific instant.
 */
export function zonedLocalToUtc(localValue: string, timeZone: string): string {
  const [date = "", time = "00:00"] = localValue.split("T");
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  const [hh = 0, mm = 0] = time.split(":").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, hh, mm));
  const offset = offsetMinutes(guess, timeZone);
  return new Date(guess.getTime() - offset * 60_000).toISOString();
}

/** UTC ISO string → value for <input type="datetime-local"> in `timeZone`. */
export function utcToZonedLocal(utcIso: string, timeZone: string): string {
  const instant = new Date(utcIso);
  const local = new Date(instant.getTime() + offsetMinutes(instant, timeZone) * 60_000);
  return local.toISOString().slice(0, 16);
}
