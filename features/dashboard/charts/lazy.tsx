"use client";
/**
 * Charts are client-only (SVG measured in the browser) and recharts is one
 * of the heaviest dependencies (~100 KB gzip). Loading it lazily keeps it out
 * of every page bundle except where a chart is actually on screen.
 */
import dynamic from "next/dynamic";
import { ChartSkeleton } from "@/components/ui/skeleton";

export const RevenueChart = dynamic(() => import("./RevenueChart").then((m) => m.RevenueChart), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

export const SignupsByRoleChart = dynamic(() => import("./SignupsByRoleChart").then((m) => m.SignupsByRoleChart), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});
