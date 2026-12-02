"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { VirtualizedTable } from "@/components/tanstack-table/virtualized-table";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useInfiniteUsers } from "./useInfiniteUsers";
import { useUsersQueryState } from "./hooks";
import type { User } from "./types";

/**
 * Infinite scroll + virtualization together: all loaded users (could be
 * thousands) live in one array, but only the visible rows are in the DOM.
 * Reaching the last rows triggers fetchNextPage().
 */
export function UserDirectory() {
  const t = useTranslations("Users");
  const [{ q }] = useUsersQueryState();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending } = useInfiniteUsers(q);

  const rows = useMemo(() => data?.pages.flatMap((p) => p.items) ?? [], [data]);
  const total = data?.pages[0]?.meta.totalCount ?? 0;

  const columns = useMemo<ColumnDef<User, unknown>[]>(
    () => [
      { accessorKey: "name", header: t("name") },
      { accessorKey: "email", header: t("email") },
      { accessorKey: "role", header: t("role") },
    ],
    [t],
  );

  if (isPending) return <TableSkeleton />;

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {rows.length} / {t("count", { count: total })}
      </p>
      <VirtualizedTable
        ariaLabel={t("title")}
        data={rows}
        columns={columns}
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
      />
      {/* Keyboard/screen-reader users get an explicit button instead of relying on scroll */}
      {hasNextPage ? (
        <button
          type="button"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
        >
          {t("loadMore")}
        </button>
      ) : (
        <p className="text-sm text-muted-foreground">{t("endOfList")}</p>
      )}
    </div>
  );
}
