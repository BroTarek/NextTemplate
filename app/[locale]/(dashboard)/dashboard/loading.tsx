import { CardSkeleton, ChartSkeleton, LoadingRegion } from "@/components/ui/skeleton";

/**
 * Shown instantly while navigating TO the dashboard (client-side transition),
 * before the page's own static shell arrives. Mirrors the real layout.
 */
export default function DashboardLoading() {
  return (
    <LoadingRegion label="Loading dashboard">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2"><CardSkeleton /><CardSkeleton /></div>
        <div className="grid gap-6 lg:grid-cols-2"><ChartSkeleton /><ChartSkeleton /></div>
      </div>
    </LoadingRegion>
  );
}
