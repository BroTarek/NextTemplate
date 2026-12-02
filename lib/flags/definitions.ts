/**
 * Feature flags
 * =============
 *
 * Ship code dark, turn it on gradually, turn it off instantly without a deploy.
 *
 *   defaultValue    used when the flags service is unreachable (fail safe!)
 *   rollout         % of users who get it (stable per user: hashed user id)
 *   roles/tenants   targeting rules
 *   environments    where the flag may be on at all
 *
 * Kinds of flags (and their lifespan):
 *   release     hide unfinished work; delete within weeks after 100%
 *   experiment  A/B tests; delete when the experiment ends
 *   ops         kill switches for expensive features; long-lived
 *   permission  per-tenant/plan entitlements; long-lived (consider RBAC instead)
 *
 * Every flag has an owner and an expiry, so old flags don't rot in the code.
 */
export interface FlagDefinition {
  description: string;
  kind: "release" | "experiment" | "ops" | "permission";
  owner: string;
  expires?: string; // ISO date; CI warns about expired release flags
  defaultValue: boolean;
  rollout?: number; // 0–100
  roles?: string[];
  tenants?: string[];
  environments?: ("development" | "staging" | "production")[];
}

export const FLAGS = {
  auditLog: {
    description: "Audit log page and sidebar entry",
    kind: "permission",
    owner: "platform",
    defaultValue: true,
    roles: ["manager", "admin"],
  },
  newDashboardCharts: {
    description: "Recharts-based dashboard widgets",
    kind: "release",
    owner: "frontend",
    expires: "2027-03-01",
    defaultValue: false,
    rollout: 25,
    environments: ["development", "staging", "production"],
  },
  exports: {
    description: "CSV / Excel / PDF export buttons",
    kind: "ops",
    owner: "frontend",
    defaultValue: true,
  },
  pwaOffline: {
    description: "Service worker with offline fallback",
    kind: "release",
    owner: "frontend",
    expires: "2027-06-01",
    defaultValue: false,
    environments: ["development", "staging"],
  },
} satisfies Record<string, FlagDefinition>;

export type FlagName = keyof typeof FLAGS;
export type FlagValues = Record<FlagName, boolean>;
