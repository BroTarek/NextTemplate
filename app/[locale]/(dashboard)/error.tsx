"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { useTranslations } from "next-intl";

/**
 * Segment-level error boundary: a crash in one dashboard page keeps the app
 * shell (sidebar, header) usable, instead of the root app/error.tsx replacing
 * everything. Server errors arrive with only a `digest` (details stay in the
 * server logs/Sentry so nothing sensitive leaks to the browser).
 */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("Errors");
  const common = useTranslations("Common");

  useEffect(() => {
    Sentry.captureException(error, { tags: { boundary: "dashboard-segment" } });
  }, [error]);

  return (
    <div role="alert" className="mx-auto mt-16 max-w-md space-y-4 text-center">
      <h1 className="text-xl font-semibold">{t("sectionFailed")}</h1>
      {error.digest && <p className="font-mono text-xs text-muted-foreground">ref: {error.digest}</p>}
      <button type="button" onClick={reset} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
        {common("retry")}
      </button>
    </div>
  );
}
