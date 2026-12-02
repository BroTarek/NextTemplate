"use client";

import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import * as Sentry from "@sentry/nextjs";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

function SectionFallback({ resetErrorBoundary }: FallbackProps) {
  const t = useTranslations("Errors");
  const common = useTranslations("Common");
  return (
    <div role="alert" className="flex flex-col items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
      <p>{t("sectionFailed")}</p>
      <button type="button" onClick={resetErrorBoundary} className="rounded-md border px-3 py-1 hover:bg-muted">
        {common("retry")}
      </button>
    </div>
  );
}

/**
 * Error boundary per page SECTION.
 *
 * app/error.tsx replaces the whole page when anything throws. On a dashboard
 * with five widgets, one broken widget should not hide the other four.
 * Wrap each independent section:
 *
 *   <SectionErrorBoundary name="revenue-chart">
 *     <Suspense fallback={<ChartSkeleton />}><RevenueChart /></Suspense>
 *   </SectionErrorBoundary>
 *
 * - Reports to Sentry tagged with the section name.
 * - "Try again" also resets failed TanStack queries inside it (useSuspenseQuery).
 */
export function SectionErrorBoundary({ name, children }: { name: string; children: ReactNode }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          FallbackComponent={SectionFallback}
          onError={(error, info) =>
            Sentry.captureException(error, { tags: { section: name }, extra: { componentStack: info.componentStack } })
          }
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
