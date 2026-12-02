/**
 * Turn optional tracking ON or OFF to match the consent state.
 * Called on page load (existing choice) and whenever the choice changes,
 * so withdrawing consent stops collection immediately, without a reload.
 */
import * as Sentry from "@sentry/nextjs";
import { setAnalyticsConsent, setRecordingConsent } from "@/lib/analytics";
import type { ConsentState } from "./consent";

let replayAdded = false;

function applySentryReplay(enabled: boolean) {
  if (enabled && !replayAdded) {
    // Added lazily: the replay code isn't even loaded for users who said no.
    Sentry.addIntegration(Sentry.replayIntegration({ maskAllText: true, blockAllMedia: true }));
    replayAdded = true;
  }
  const replay = Sentry.getReplay();
  if (!replay) return;
  if (enabled) replay.start();
  else void replay.stop();
}

export function applyConsent(state: ConsentState | null): void {
  const analytics = state?.analytics === true;
  const replays = state?.replays === true;
  setAnalyticsConsent(analytics);
  setRecordingConsent(analytics && replays); // recordings are part of PostHog, which needs analytics
  applySentryReplay(replays);
}
