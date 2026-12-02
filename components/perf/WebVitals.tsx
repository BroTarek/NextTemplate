"use client";

import { useReportWebVitals } from "next/web-vitals";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";

/**
 * Real-user monitoring of Core Web Vitals (field data, not lab data):
 *
 *   LCP  Largest Contentful Paint   good ≤ 2.5 s   (loading)
 *   INP  Interaction to Next Paint  good ≤ 200 ms  (responsiveness)
 *   CLS  Cumulative Layout Shift    good ≤ 0.1     (visual stability)
 *   + FCP, TTFB for diagnosis
 *
 * Each metric is sent with sendBeacon (survives page unload) to
 * /api/vitals → structured log → dashboard/alerts, and to product analytics
 * so slow pages can be correlated with drop-off. Report the 75th percentile
 * per route, the same way Google's CrUX does.
 */
export function WebVitals() {
  const pathname = usePathname();
  useReportWebVitals((metric) => {
    const body = JSON.stringify({
      name: metric.name,
      value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
      rating: metric.rating, // "good" | "needs-improvement" | "poor"
      id: metric.id,
      navigationType: metric.navigationType,
      route: pathname,
    });
    if (!navigator.sendBeacon?.("/api/vitals", body)) {
      fetch("/api/vitals", { method: "POST", body, keepalive: true }).catch(() => {});
    }
    track("web_vital", { name: metric.name, value: metric.value, rating: metric.rating, route: pathname });
  });
  return null;
}
