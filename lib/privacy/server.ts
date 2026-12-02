import "server-only";
import { cookies } from "next/headers";
import { CONSENT_COOKIE, parseConsent, type ConsentState } from "./consent";

/**
 * The visitor's consent, readable in server components and route handlers,
 * e.g. to skip rendering a third-party embed, or to tell .NET not to enrich
 * analytics for this user.
 */
export async function getServerConsent(): Promise<ConsentState | null> {
  return parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);
}
