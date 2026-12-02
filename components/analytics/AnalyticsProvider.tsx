"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { useSession } from "@/components/auth/SessionProvider";
import { identify, initAnalytics, setAnalyticsConsent, track } from "@/lib/analytics";

const CONSENT_KEY = "analytics-consent";

/** Loads analytics, tracks page views on client navigations, identifies the user. */
export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale();
  const session = useSession();
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);

  useEffect(() => {
    initAnalytics();
    const stored = localStorage.getItem(CONSENT_KEY) as "granted" | "denied" | null;
    setConsent(stored);
    if (stored) setAnalyticsConsent(stored === "granted");
  }, []);

  useEffect(() => {
    if (session) identify(session.user.id, { role: session.user.role, tenantId: session.user.tenantId });
  }, [session]);

  useEffect(() => {
    track("page_view", { path: pathname, locale });
  }, [pathname, locale]);

  const decide = (value: "granted" | "denied") => {
    localStorage.setItem(CONSENT_KEY, value);
    setConsent(value);
    setAnalyticsConsent(value === "granted");
  };

  return (
    <>
      {children}
      {consent === null && process.env.NEXT_PUBLIC_POSTHOG_KEY && (
        <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-xl border bg-popover p-4 shadow-xl">
          <p className="flex-1 text-sm">We use anonymous analytics to improve the product. No personal data is collected.</p>
          <button type="button" onClick={() => decide("denied")} className="rounded-md border px-3 py-1.5 text-sm">Decline</button>
          <button type="button" onClick={() => decide("granted")} className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">Accept</button>
        </div>
      )}
    </>
  );
}
