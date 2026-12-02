/**
 * Flags are evaluated on the SERVER, once per request, then passed to the
 * client through <FlagsProvider>. Benefits: no flicker (the first HTML is
 * already correct), targeting rules and rollout lists never ship to the
 * browser, and server components/actions can check flags too.
 */
import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { getSession } from "@/lib/auth/session";
import { getTenantById } from "@/lib/tenant/resolve";
import { logger } from "@/lib/observability/logger";
import type { FlagDefinition, FlagName, FlagValues } from "./definitions";
import { evaluateAllFlags } from "./evaluate";

/** Remote kill switches (e.g. a JSON file on a CDN or a flags service). Cached 60 s. */
async function fetchRemoteOverrides(): Promise<Partial<Record<FlagName, Partial<FlagDefinition>>>> {
  if (!process.env.FLAGS_URL) return {};
  try {
    const res = await fetch(process.env.FLAGS_URL, { next: { revalidate: 60 }, signal: AbortSignal.timeout(1500) });
    return res.ok ? await res.json() : {};
  } catch (error) {
    // Fail safe: if the flags service is down, every flag uses its defaultValue.
    logger.warn("flags.remote_unavailable", { error: String(error) });
    return {};
  }
}

export const getFlags = cache(async (): Promise<FlagValues> => {
  const [session, remote, h] = await Promise.all([getSession(), fetchRemoteOverrides(), headers()]);
  const tenant = getTenantById(h.get("x-tenant-id"));
  return evaluateAllFlags({
    userId: session?.user.id,
    role: session?.user.role,
    tenantId: tenant?.id,
    tenantOverrides: tenant?.features,
    environment: (process.env.APP_ENV as "development" | "staging" | "production") ?? "development",
    remote,
  });
});

/** In a server component or action: `if (!(await flag("exports"))) notFound();` */
export async function flag(name: FlagName): Promise<boolean> {
  return (await getFlags())[name];
}
