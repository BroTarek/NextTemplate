"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { useSession } from "@/components/auth/SessionProvider";
import { identify, initAnalytics, track } from "@/lib/analytics";

/**
 * Loads analytics (opted-out by default), tracks page views on client
 * navigations, identifies the user by internal ID. Whether anything is
 * actually SENT is decided by the consent state: see
 * components/privacy/ConsentManager.tsx and lib/privacy/effects.ts.
 */
export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale();
  const session = useSession();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (session) identify(session.user.id, { role: session.user.role, tenantId: session.user.tenantId });
  }, [session]);

  useEffect(() => {
    track("page_view", { path: pathname, locale });
  }, [pathname, locale]);

  return <>{children}</>;
}
