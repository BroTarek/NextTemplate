import "server-only";
import { headers } from "next/headers";
import { getTenantById, TENANT_HEADER, type TenantConfig } from "./resolve";

/** The tenant proxy.ts resolved from the subdomain for this request (or null on the root domain). */
export async function getCurrentTenant(): Promise<TenantConfig | null> {
  return getTenantById((await headers()).get(TENANT_HEADER)) ?? null;
}
