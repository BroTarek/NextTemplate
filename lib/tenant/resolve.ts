/**
 * Multi-tenancy: which customer is this request for?
 * ==================================================
 *
 * Strategy: subdomain per tenant.
 *   acme.app.com    → tenant "acme"
 *   globex.app.com  → tenant "globex"
 *   app.com / www   → no tenant (marketing site, tenant picker)
 *
 * The tenant ID travels as X-Tenant-Id: proxy → server components → .NET,
 * where EF Core global query filters scope every query to that tenant.
 * The frontend NEVER trusts a tenant ID from the client for data access;
 * .NET also checks that the JWT's `tid` claim matches.
 *
 * Alternatives: path prefix (/t/acme/…) or custom domains (acme.com →
 * lookup table). Swap resolveTenant() to support them.
 */
export const TENANT_HEADER = "x-tenant-id";

export interface TenantConfig {
  id: string;
  name: string;
  /** OKLCH brand colour, injected as --brand (see app/globals.css) */
  brand: string;
  logoUrl: string;
  defaultLocale: "en" | "ar" | "fr" | "es";
  /** Per-tenant feature switches (merged with global flags in lib/flags) */
  features: Record<string, boolean>;
}

/** In production this comes from a tenants table/API and is cached. */
export const TENANTS: Record<string, TenantConfig> = {
  acme: {
    id: "acme",
    name: "Acme Corp",
    brand: "oklch(0.55 0.2 260)",
    logoUrl: "/tenants/acme.svg",
    defaultLocale: "en",
    features: { auditLog: true, exports: true },
  },
  nile: {
    id: "nile",
    name: "Nile Logistics",
    brand: "oklch(0.6 0.15 160)",
    logoUrl: "/tenants/nile.svg",
    defaultLocale: "ar",
    features: { auditLog: false, exports: true },
  },
};

const RESERVED = new Set(["www", "app", "api", "admin"]);

/**
 * undefined → root domain (no tenant), null → unknown tenant (404),
 * TenantConfig → a known tenant.
 */
export function resolveTenant(host: string | null): TenantConfig | null | undefined {
  if (!host) return undefined;
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";
  const hostname = host.toLowerCase();
  if (hostname === root || !hostname.endsWith(`.${root}`)) return undefined;
  const sub = hostname.slice(0, -(root.length + 1));
  if (RESERVED.has(sub)) return undefined;
  return TENANTS[sub] ?? null;
}

export function getTenantById(id: string | null | undefined): TenantConfig | undefined {
  return id ? TENANTS[id] : undefined;
}
