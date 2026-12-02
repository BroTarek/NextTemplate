import { FLAGS, type FlagDefinition, type FlagName, type FlagValues } from "./definitions";

export interface FlagContext {
  userId?: string | undefined;
  role?: string | undefined;
  tenantId?: string | undefined;
  environment: "development" | "staging" | "production";
  /** Per-tenant switches from lib/tenant (they win over everything else) */
  tenantOverrides?: Record<string, boolean> | undefined;
  /** Remote overrides from the flags service (kill switches) */
  remote?: Partial<Record<FlagName, Partial<FlagDefinition>>> | undefined;
}

/**
 * Deterministic 0–99 bucket for (flag, user): the same user always lands in
 * the same bucket, so a 25% rollout doesn't flicker between page loads, and
 * different flags get independent buckets.
 */
export function bucket(flag: string, userId: string): number {
  let hash = 2166136261; // FNV-1a
  for (const char of `${flag}:${userId}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100;
}

export function evaluateFlag(name: FlagName, ctx: FlagContext): boolean {
  const def: FlagDefinition = { ...FLAGS[name], ...ctx.remote?.[name] };

  const tenantOverride = ctx.tenantOverrides?.[name];
  if (tenantOverride !== undefined) return tenantOverride;
  if (def.environments && !def.environments.includes(ctx.environment)) return false;
  if (def.tenants && (!ctx.tenantId || !def.tenants.includes(ctx.tenantId))) return false;
  if (def.roles && (!ctx.role || !def.roles.includes(ctx.role))) return false;
  if (def.rollout !== undefined) {
    if (!ctx.userId) return false; // anonymous users don't get partial rollouts
    return bucket(name, ctx.userId) < def.rollout;
  }
  return def.defaultValue;
}

export function evaluateAllFlags(ctx: FlagContext): FlagValues {
  return Object.fromEntries((Object.keys(FLAGS) as FlagName[]).map((n) => [n, evaluateFlag(n, ctx)])) as FlagValues;
}
