/**
 * Silent token refresh in the browser, with "single flight".
 *
 * Problem: the access token expires while the dashboard fires 6 requests at
 * once. All 6 get 401. Naively each would call /refresh, and with refresh-token
 * ROTATION (each refresh token is single-use) the 2nd–6th refresh calls fail
 * and log the user out.
 *
 * Solution: the first 401 starts ONE refresh; every other 401 that arrives
 * meanwhile awaits the same promise, then all 6 requests are retried.
 */
import { CSRF_HEADER, getCsrfTokenFromDocument } from "@/lib/security/csrf";

let inflight: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  if (!inflight) {
    inflight = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "same-origin",
      headers: { [CSRF_HEADER]: getCsrfTokenFromDocument() ?? "" },
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        // Release on the next tick so requests queued in this tick share the result.
        setTimeout(() => {
          inflight = null;
        }, 0);
      });
  }
  return inflight;
}

/** Called when refresh itself fails: the session is really over. */
export function redirectToLogin(reason = "expired"): void {
  const here = window.location.pathname + window.location.search;
  window.location.assign(`/login?reason=${reason}&callbackUrl=${encodeURIComponent(here)}`);
}
