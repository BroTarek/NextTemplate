/**
 * Deterministic fake data for MSW (same output every run → stable tests and
 * visual snapshots). 500 users is enough to exercise pagination,
 * virtualization and infinite scrolling.
 */
import type { User } from "@/features/users/types";
import type { ActivityItem, Kpis, RevenuePoint, RoleCount } from "@/features/dashboard/data";
import type { AuditEntry } from "@/features/audit/types";

const FIRST = ["Ali", "Sara", "Omar", "Mona", "Youssef", "Nour", "Karim", "Laila", "Hassan", "Salma", "Ahmed", "Dina"];
const LAST = ["Hassan", "Mostafa", "Ibrahim", "Fathy", "Saeed", "Khalil", "Nabil", "Zaki"];
const ROLES = ["viewer", "editor", "manager", "admin"] as const;

/** Tiny seeded PRNG so "random" data is reproducible. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const BASE = Date.UTC(2026, 0, 1);

export const users: User[] = Array.from({ length: 500 }, (_, i) => {
  const name = `${pick(FIRST)} ${pick(LAST)}`;
  return {
    id: String(i + 1),
    name,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}${i}@example.com`,
    role: i === 0 ? "admin" : pick(ROLES),
    department: pick(["hr", "it", "sales", "ops"]),
    isFavorite: rand() > 0.85,
    createdAt: new Date(BASE + Math.floor(rand() * 330) * 86_400_000).toISOString(),
    lastSeenAt: rand() > 0.2 ? new Date(Date.UTC(2026, 11, 1) - Math.floor(rand() * 72) * 3_600_000).toISOString() : null,
  };
});

export const fields = [
  { id: 1, name: "Engineering", company: ["Acme"] },
  { id: 2, name: "Design", company: ["Acme", "Nile"] },
  { id: 3, name: "Sales", company: [] },
];

export const kpis: Kpis = {
  revenue: 1_284_500,
  revenueChange: 0.124,
  activeUsers: 3_420,
  activeUsersChange: -0.031,
  updatedAt: new Date(Date.UTC(2026, 11, 2, 8)).toISOString(),
};

export const revenue: RevenuePoint[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map(
  (month, i) => ({ month: `2026-${String(i + 1).padStart(2, "0")}`, revenue: 80_000 + Math.round(rand() * 60_000) + i * 3_000, target: 100_000 + i * 2_500 }),
);
void revenue; // month labels are formatted with Intl in the chart

export const signupsByRole: RoleCount[] = ROLES.map((role) => ({ role, count: users.filter((u) => u.role === role).length }));

export const audit: AuditEntry[] = Array.from({ length: 60 }, (_, i) => {
  const actor = users[Math.floor(rand() * 20)]!;
  const action = pick(["created", "updated", "deleted", "login"] as const);
  return {
    id: `a${i}`,
    at: new Date(Date.UTC(2026, 11, 2, 10) - i * 47 * 60_000).toISOString(),
    actor: { id: actor.id, name: actor.name },
    action,
    entity: { type: "user", id: String(100 + i), label: users[100 + i]!.name },
    changes:
      action === "updated"
        ? [
            { field: "role", before: "viewer", after: "editor" },
            { field: "department", before: "sales", after: "ops" },
          ]
        : [],
    ip: `10.0.${i % 4}.${10 + i}`,
    correlationId: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
  };
});

export const recentActivity: ActivityItem[] = audit.slice(0, 8).map((a) => ({
  id: a.id,
  actor: a.actor.name,
  action: a.action,
  entity: a.entity.label,
  at: a.at,
}));
