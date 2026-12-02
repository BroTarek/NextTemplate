import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

/**
 * Layout for every authenticated page (route group "(dashboard)": the
 * parentheses keep the folder name out of the URL).
 *
 * `modal` is a PARALLEL ROUTE slot (the @modal folder). It renders next to the
 * page instead of replacing it. Together with the intercepting route
 * @modal/(.)users/[id], clicking a user in the list opens their profile in a
 * dialog over the list, while the URL becomes /users/42:
 *   - refresh or share the link → the full profile page (users/[id]/page.tsx)
 *   - browser Back → closes the dialog, list scroll position intact.
 *
 * Auth: proxy.ts already redirected guests. Pages that need a specific role
 * still call requireRole() (proxy is not a security boundary on its own).
 */
/** Everything behind login: private, so never indexed or followed by crawlers. */
export const metadata: Metadata = { robots: { index: false, follow: false, nocache: true } };

export default function DashboardLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <AppShell>
      {children}
      {modal}
    </AppShell>
  );
}
