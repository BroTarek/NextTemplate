"use client";

import { useSyncExternalStore } from "react";

/**
 * Screen-reader announcements for things that change without focus moving:
 * "3 results", "Saved", "New message from Ali", "Upload complete".
 *
 *   announce("12 users found");                 // polite: waits for a pause
 *   announce("Session expiring", "assertive");  // interrupts (use rarely)
 *
 * The two live regions are mounted ONCE (root layout) and stay in the DOM:
 * a live region added at the same moment as its text is often not read.
 */
type Politeness = "polite" | "assertive";

let messages: Record<Politeness, string> = { polite: "", assertive: "" };
const listeners = new Set<() => void>();

export function announce(message: string, politeness: Politeness = "polite") {
  // Clear first so the same message twice is announced twice.
  messages = { ...messages, [politeness]: "" };
  listeners.forEach((l) => l());
  setTimeout(() => {
    messages = { ...messages, [politeness]: message };
    listeners.forEach((l) => l());
  }, 50);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function LiveAnnouncer() {
  const current = useSyncExternalStore(subscribe, () => messages, () => messages);
  return (
    <>
      <div aria-live="polite" aria-atomic="true" role="status" className="sr-only">{current.polite}</div>
      <div aria-live="assertive" aria-atomic="true" role="alert" className="sr-only">{current.assertive}</div>
    </>
  );
}
