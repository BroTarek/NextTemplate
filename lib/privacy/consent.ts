/**
 * Consent (GDPR Art. 6–7, ePrivacy, Egypt PDPL Law 151/2020)
 * ===========================================================
 *
 * Categories:
 *   necessary  sign-in cookies, CSRF, language, consent itself: no consent needed
 *   analytics  PostHog product analytics
 *   replays    Sentry Session Replay + PostHog session recordings
 *
 * Rules this implements:
 *  - Nothing optional runs before a choice (analytics and replays default OFF).
 *  - "Reject all" is as easy as "Accept all" (same level, same styling).
 *  - Consent is granular, can be changed or withdrawn any time (footer link,
 *    settings page), and withdrawing is as easy as giving.
 *  - The choice is versioned: when CONSENT_VERSION changes (new purpose or
 *    processor), everyone is asked again.
 *  - Stored in a first-party cookie (not localStorage) so the SERVER also knows
 *    the choice (lib/privacy/server.ts), with a timestamp as proof of consent.
 *    For audit-grade proof, also POST each decision to .NET (recordConsent()).
 */
export const CONSENT_COOKIE = "consent";
export const CONSENT_VERSION = 2;
const MAX_AGE_SECONDS = 180 * 24 * 60 * 60; // re-ask after ~6 months (common regulator guidance)

export interface ConsentState {
  version: number;
  analytics: boolean;
  replays: boolean;
  decidedAt: string; // ISO timestamp
}

export type ConsentCategory = "analytics" | "replays";

export function parseConsent(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>;
    if (value.version !== CONSENT_VERSION) return null; // outdated → ask again
    return {
      version: CONSENT_VERSION,
      analytics: value.analytics === true,
      replays: value.replays === true,
      decidedAt: String(value.decidedAt ?? ""),
    };
  } catch {
    return null;
  }
}

export function serializeConsent(state: ConsentState): string {
  return encodeURIComponent(JSON.stringify(state));
}

// ── Client-side store (useSyncExternalStore) ──────────────────────────────────

type Listener = () => void;
const listeners = new Set<Listener>();
let preferencesOpen = false;
let cached: { raw: string | undefined; state: ConsentState | null } = { raw: undefined, state: null };

function readCookie(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
}

export function getConsent(): ConsentState | null {
  const raw = readCookie();
  if (raw !== cached.raw) cached = { raw, state: parseConsent(raw) }; // stable reference for React
  return cached.state;
}

export function saveConsent(choice: Pick<ConsentState, ConsentCategory>): ConsentState {
  const state: ConsentState = { version: CONSENT_VERSION, ...choice, decidedAt: new Date().toISOString() };
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${serializeConsent(state)}; path=/; max-age=${MAX_AGE_SECONDS}; samesite=lax${secure}`;
  preferencesOpen = false;
  listeners.forEach((l) => l());
  return state;
}

export function subscribeConsent(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Footer "Cookie settings" link and the settings page call this. */
export function openConsentPreferences(): void {
  preferencesOpen = true;
  listeners.forEach((l) => l());
}
export function closeConsentPreferences(): void {
  preferencesOpen = false;
  listeners.forEach((l) => l());
}
export function isPreferencesOpen(): boolean {
  return preferencesOpen;
}
