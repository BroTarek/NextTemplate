"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { TenantConfig } from "./resolve";

const TenantContext = createContext<TenantConfig | null>(null);

/**
 * Per-tenant branding without a rebuild: the tenant's brand colour replaces
 * the --brand design token (app/globals.css), so every `bg-primary`,
 * `text-primary`, focus ring and chart that uses it switches automatically.
 * Logo and name come from the same config.
 */
export function TenantProvider({ tenant, children }: { tenant: TenantConfig | null; children: ReactNode }) {
  return (
    <TenantContext.Provider value={tenant}>
      {tenant && <style>{`:root{--brand:${tenant.brand}}`}</style>}
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantConfig | null {
  return useContext(TenantContext);
}

/** Tenant logo with a sensible fallback to the product name. */
export function TenantLogo() {
  const tenant = useTenant();
  if (!tenant) return <span className="font-bold">Next Template</span>;
  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG, no optimisation needed
  return <img src={tenant.logoUrl} alt={tenant.name} className="h-6 w-auto" />;
}
