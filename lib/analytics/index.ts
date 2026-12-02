/**
 * Product analytics (PostHog)
 * ===========================
 *
 * Typed events: the event catalogue below is the contract between product
 * and engineering. Adding an event = adding a line here, so names stay
 * consistent ("user_exported" not "Export clicked" / "exportUsers").
 *
 * Privacy rules enforced here:
 *  - nothing is sent before consent (lib/privacy/consent.ts + ConsentManager),
 *  - users are identified by internal ID only, never email or name,
 *  - inputs and text are masked in session recordings,
 *  - Do-Not-Track is respected.
 */
import posthog from "posthog-js";

export interface AnalyticsEvents {
  page_view: { path: string; locale: string };
  login_succeeded: { method: "password" | "sso" | "mfa" };
  user_role_changed: { from: string; to: string };
  user_deleted: { undone: boolean };
  users_exported: { format: "csv" | "xlsx" | "pdf"; rows: number };
  field_created: Record<string, never>;
  command_palette_used: { action: string };
  web_vital: { name: string; value: number; rating: string; route: string };
  feature_flag_exposed: { flag: string; variant: string | boolean };
}

let enabled = false;

export function initAnalytics(): void {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || typeof window === "undefined" || enabled) return;
  if (navigator.doNotTrack === "1") return;
  posthog.init(key, {
    api_host: "/ingest", // proxied through our domain (see docs/observability.md)
    ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    capture_pageview: false, // we send page_view ourselves on route changes
    persistence: "localStorage+cookie",
    session_recording: { maskAllInputs: true, maskTextSelector: "*" },
    disable_session_recording: true, // recordings start only with "replays" consent
    opt_out_capturing_by_default: true, // nothing until consent
  });
  enabled = true;
}

export function setAnalyticsConsent(granted: boolean): void {
  if (!enabled) return;
  if (granted) posthog.opt_in_capturing();
  else posthog.opt_out_capturing();
}

/** Session recordings are a separate consent category ("replays"). */
export function setRecordingConsent(granted: boolean): void {
  if (!enabled) return;
  if (granted) posthog.startSessionRecording();
  else posthog.stopSessionRecording();
}

export function track<E extends keyof AnalyticsEvents>(event: E, properties: AnalyticsEvents[E]): void {
  if (!enabled || posthog.has_opted_out_capturing()) return;
  posthog.capture(event, properties);
}

/** Internal ID + coarse traits only (role, tenant). No PII. */
export function identify(userId: string, traits: { role: string; tenantId?: string | undefined }): void {
  if (!enabled) return;
  posthog.identify(userId, traits);
  if (traits.tenantId) posthog.group("tenant", traits.tenantId);
}

export function resetAnalytics(): void {
  if (enabled) posthog.reset(); // on logout: next user starts a fresh identity
}
