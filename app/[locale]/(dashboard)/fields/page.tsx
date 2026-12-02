import { Suspense } from "react";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { Can } from "@/components/auth/Can";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { getCachedFields } from "@/lib/data/fields";
import { FieldsServerForm } from "./FieldsServerForm";

/**
 * Reads come from the server cache ("use cache" in lib/data/fields.ts),
 * writes go through a server action that calls updateTag().
 * The heading and form are part of the prerendered static shell; the list is
 * a dynamic hole because it depends on the tenant header.
 */
export default async function FieldsPage() {
  const t = await getTranslations("Fields");
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <Can I="create" a="fields">
        <FieldsServerForm />
      </Can>
      <Suspense fallback={<TableSkeleton rows={5} columns={1} />}>
        <FieldsList />
      </Suspense>
    </div>
  );
}

async function FieldsList() {
  // Request data is read OUTSIDE the cached function and passed in as the cache key.
  const tenantId = (await headers()).get("x-tenant-id") ?? "default";
  const fields = await getCachedFields(tenantId);
  if (fields.length === 0) return <EmptyState title="No fields yet" description="Create the first one above." />;
  return (
    <ul className="divide-y rounded-xl border">
      {fields.map((f) => (
        <li key={f.id} className="p-3">{f.name}</li>
      ))}
    </ul>
  );
}
