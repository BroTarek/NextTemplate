import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { dotnetFetchPaginated } from "@/lib/api/server";
import { requirePermission } from "@/lib/auth/session";
import { flag } from "@/lib/flags/server";
import { TableSkeleton } from "@/components/ui/skeleton";
import { AuditTimeline } from "@/features/audit/AuditTimeline";
import type { AuditEntry } from "@/features/audit/types";

/**
 * Audit log. Three independent gates:
 *  - proxy.ts: role ≥ manager for /audit,
 *  - requirePermission("audit:view") here (server-side truth),
 *  - the "auditLog" flag (per-tenant entitlement: some plans don't include it).
 */
export default async function AuditPage({ searchParams }: PageProps<"/[locale]/audit">) {
  const t = await getTranslations("Audit");
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <Suspense fallback={<TableSkeleton rows={6} columns={2} />}>
        <AuditData searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AuditData({ searchParams }: { searchParams: PageProps<"/[locale]/audit">["searchParams"] }) {
  await requirePermission("audit:view");
  if (!(await flag("auditLog"))) notFound();
  const { actorId } = await searchParams;
  const query = new URLSearchParams({ pageSize: "50", ...(typeof actorId === "string" ? { actorId } : {}) });
  const { items } = await dotnetFetchPaginated<AuditEntry>(`/audit?${query}`);
  return <AuditTimeline entries={items} />;
}
