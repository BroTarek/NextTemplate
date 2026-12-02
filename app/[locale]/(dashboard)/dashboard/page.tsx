import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { CardSkeleton, ChartSkeleton, Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import { KpiCards, RecentActivity, RevenueWidget, SignupsWidget, Welcome } from "@/features/dashboard/widgets";

export const metadata: Metadata = { title: "Dashboard" };

/**
 * Streaming + Partial Prerendering
 * ================================
 *
 * The static parts (heading, grid, skeletons) are prerendered at build time
 * and sent instantly. Every <Suspense> boundary is a "hole" that streams in
 * when its own data resolves, in whatever order they finish:
 *
 *   0 ms     shell + 4 skeletons          (from the CDN)
 *   120 ms   KPIs replace their skeleton
 *   300 ms   charts
 *   900 ms   recent activity (slow audit query) — nothing else waited for it
 *
 * Each section also has its own error boundary: one failing endpoint shows a
 * "retry" box in that card while the rest of the dashboard works.
 *
 * Anti-pattern this replaces: `const [a, b, c] = await Promise.all(...)` at the
 * top of the page, where the slowest request blocks the whole page.
 */
export default async function DashboardPage() {
  const t = await getTranslations("Dashboard");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <Suspense fallback={<Skeleton className="mt-1 h-4 w-48" />}>
          <Welcome />
        </Suspense>
      </header>

      <SectionErrorBoundary name="kpis">
        <Suspense fallback={<div className="grid gap-4 sm:grid-cols-2"><CardSkeleton /><CardSkeleton /></div>}>
          <KpiCards />
        </Suspense>
      </SectionErrorBoundary>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionErrorBoundary name="revenue-chart">
          <Suspense fallback={<ChartSkeleton />}>
            <RevenueWidget />
          </Suspense>
        </SectionErrorBoundary>
        <SectionErrorBoundary name="signups-chart">
          <Suspense fallback={<ChartSkeleton />}>
            <SignupsWidget />
          </Suspense>
        </SectionErrorBoundary>
      </div>

      <section aria-labelledby="activity-heading" className="space-y-2">
        <h2 id="activity-heading" className="font-semibold">{t("recentActivity")}</h2>
        <SectionErrorBoundary name="recent-activity">
          <Suspense fallback={<TableSkeleton rows={4} columns={2} />}>
            <RecentActivity />
          </Suspense>
        </SectionErrorBoundary>
      </section>
    </div>
  );
}
