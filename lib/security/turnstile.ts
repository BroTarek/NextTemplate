/**
 * Bot protection with Cloudflare Turnstile
 * ========================================
 *
 * Rate limiting (lib/security/rate-limit.ts) caps how fast ONE client can
 * hammer login. Credential stuffing and fake sign-ups come from thousands of
 * IPs, each staying under the limit. A CAPTCHA makes every attempt cost a
 * real browser solving a challenge.
 *
 * Why Turnstile: free, no image puzzles for most users (it runs invisible
 * browser checks and only shows a checkbox when unsure), no ad tracking, and
 * accessible (no "pick the traffic lights"). hCaptcha works the same way:
 * swap the verify URL and the widget script.
 *
 * Flow:
 *   1. <Turnstile action="login" /> renders the widget; on success it puts a
 *      one-time token in a hidden input named "cf-turnstile-response".
 *   2. The server action calls verifyTurnstile(token, { action, ip }) BEFORE
 *      doing anything expensive (password hashing in .NET, sending emails).
 *   3. Tokens are single-use and expire after 5 minutes; the widget is reset
 *      after every submission.
 *
 * Test keys (always pass, safe to commit; see .env.development):
 *   site key   1x00000000000000000000AA
 *   secret     1x0000000000000000000000000000000AA
 */
import "server-only";
import { logger } from "@/lib/observability/logger";

export const TURNSTILE_FIELD = "cf-turnstile-response";
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileAction = "login" | "register" | "forgot_password" | "reset_password";

interface SiteverifyResponse {
  success: boolean;
  "error-codes": string[];
  action?: string;
  hostname?: string;
  challenge_ts?: string;
}

export interface TurnstileResult {
  success: boolean;
  reason?: string;
}

export async function verifyTurnstile(
  token: FormDataEntryValue | null,
  { action, ip }: { action: TurnstileAction; ip?: string },
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    // Fail CLOSED in production: a missing secret must not silently disable bot protection.
    if (process.env.APP_ENV === "production") {
      logger.error("turnstile.misconfigured");
      return { success: false, reason: "misconfigured" };
    }
    return { success: true, reason: "skipped-no-secret" };
  }

  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return { success: false, reason: "missing-token" };
  }

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({
        secret,
        response: token,
        ...(ip && ip !== "unknown" ? { remoteip: ip } : {}),
        // Lets Cloudflare de-duplicate if we retry this exact call.
        idempotency_key: crypto.randomUUID(),
      }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    const data = (await res.json()) as SiteverifyResponse;

    if (!data.success) return { success: false, reason: data["error-codes"].join(",") || "rejected" };

    // A token solved on the "register" page must not be replayed on "login".
    if (data.action && data.action !== action) return { success: false, reason: "action-mismatch" };

    const expectedHosts = process.env.TURNSTILE_EXPECTED_HOSTNAMES?.split(",").map((h) => h.trim());
    if (expectedHosts?.length && data.hostname && !expectedHosts.includes(data.hostname)) {
      return { success: false, reason: "hostname-mismatch" };
    }
    return { success: true };
  } catch (error) {
    // Cloudflare unreachable: fail closed (rate limiting still applies) and alert.
    logger.error("turnstile.verify_failed", { error: String(error) });
    return { success: false, reason: "verify-unavailable" };
  }
}
