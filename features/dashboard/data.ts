/**
 * Dashboard data. Each widget fetches its own data so they can stream
 * independently: a slow "recent activity" query no longer delays the KPIs.
 */
import "server-only";
import { dotnetFetch } from "@/lib/api/server";

export interface Kpis {
  revenue: number;
  revenueChange: number; // ratio, e.g. 0.12 = +12%
  activeUsers: number;
  activeUsersChange: number;
  updatedAt: string;
}
export interface RevenuePoint { month: string; revenue: number; target: number }
export interface RoleCount { role: string; count: number }
export interface ActivityItem { id: string; actor: string; action: "created" | "updated" | "deleted" | "login"; entity: string; at: string }

export const getKpis = () => dotnetFetch<Kpis>("/dashboard/kpis");
export const getRevenueSeries = () => dotnetFetch<RevenuePoint[]>("/dashboard/revenue?months=12");
export const getSignupsByRole = () => dotnetFetch<RoleCount[]>("/dashboard/signups-by-role");
export const getRecentActivity = () => dotnetFetch<ActivityItem[]>("/audit?pageSize=8");
