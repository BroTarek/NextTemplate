"use client";

import { useEffect, useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useQueryClient } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DataTable } from "@/components/tanstack-table/data-table";
import type { TableState } from "@/components/tanstack-table/types";
import { Can, usePermission } from "@/components/auth/Can";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { announce } from "@/components/a11y/LiveAnnouncer";
import { ROLES } from "@/lib/authz/types";
import { ExportMenu } from "@/components/export/ExportMenu";
import { FavoriteButton } from "./FavoriteButton";
import { useDeleteUser, useOptimisticRemove, useUpdateUserRole, useUsers, useUsersQueryState, userKeys } from "./hooks";
import { sortToSorting, sortingToSort } from "./search-params";
import type { User } from "./types";

/**
 * Users table: server-side filtering/sorting/pagination driven by the URL.
 *
 *   URL (nuqs) ──▶ query object ──▶ TanStack Query key ──▶ /api/bff/users?…
 *        ▲                                                    │
 *        └──────── DataTable onStateChange ◀──────────────────┘
 *
 * The server page prefetched the first page with the same key, so the first
 * render has data (no loading spinner, no layout shift).
 */
export function UsersTable() {
  const t = useTranslations("Users");
  const format = useFormatter();
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [query, setQuery] = useUsersQueryState();
  const { data, isFetching } = useUsers(query);
  const updateRole = useUpdateUserRole();
  const deleteUser = useDeleteUser();
  const optimisticRemove = useOptimisticRemove();
  const canEditRole = usePermission("update", "users");

  const total = data?.meta.totalCount ?? 0;
  // Tell screen-reader users how many results their filter produced.
  useEffect(() => {
    if (data) announce(t("count", { count: total }));
  }, [data, total, t]);

  async function onDelete(user: User) {
    const ok = await confirm({
      title: t("deleteConfirmTitle", { name: user.name }),
      description: t("deleteConfirmBody"),
      destructive: true,
    });
    if (!ok) return;

    // Optimistic delete with Undo: hide now, call the API only if not undone.
    const restore = optimisticRemove(user.id);
    let undone = false;
    toast(t("deleted", { name: user.name }), {
      action: { label: t("undo"), onClick: () => { undone = true; restore(); } },
      onAutoClose: () => !undone && deleteUser.mutate(user.id),
      onDismiss: () => !undone && deleteUser.mutate(user.id),
    });
  }

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: "favorite",
        header: () => <span className="sr-only">{t("favorite")}</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <FavoriteButton
            userId={row.original.id}
            isFavorite={row.original.isFavorite}
            onChanged={() => queryClient.invalidateQueries({ queryKey: userKeys.lists() })}
          />
        ),
      },
      {
        accessorKey: "name",
        header: t("name"),
        // Link → intercepted by @modal/(.)users/[id]: opens a dialog, URL becomes /users/:id
        cell: ({ row }) => (
          <Link href={`/users/${row.original.id}`} className="font-medium underline-offset-4 hover:underline">
            {row.original.name}
          </Link>
        ),
      },
      { accessorKey: "email", header: t("email"), cell: ({ getValue }) => <bdi>{getValue<string>()}</bdi> },
      {
        accessorKey: "role",
        header: t("role"),
        cell: ({ row }) =>
          canEditRole ? (
            <select
              aria-label={`${t("role")}: ${row.original.name}`}
              value={row.original.role}
              onChange={(e) => updateRole.mutate({ id: row.original.id, role: e.target.value as User["role"] })}
              className="rounded border bg-background px-2 py-1"
            >
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          ) : (
            <span className="capitalize">{row.original.role}</span>
          ),
      },
      {
        accessorKey: "createdAt",
        header: t("createdAt"),
        cell: ({ getValue }) => format.dateTime(new Date(getValue<string>()), "short"),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <Can I="delete" a="users">
            <button
              type="button"
              onClick={() => onDelete(row.original)}
              className="rounded px-2 py-1 text-sm text-destructive hover:bg-destructive/10"
              aria-label={`${t("deleteConfirmTitle", { name: row.original.name })}`}
            >
              🗑
            </button>
          </Can>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers are stable via React Compiler
    [t, format, canEditRole],
  );

  const tableState: TableState = {
    globalFilter: query.q,
    sorting: sortToSorting(query.sort),
    pagination: { pageIndex: query.page - 1, pageSize: query.pageSize },
  };

  const onStateChange = (next: TableState) =>
    setQuery({
      q: next.globalFilter || null, // null removes the param from the URL
      sort: sortingToSort(next.sorting) || null,
      page: next.pagination.pageIndex + 1,
      pageSize: next.pagination.pageSize,
    });

  return (
    <div className="space-y-3" aria-busy={isFetching}>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm">
          <span className="sr-only">{t("role")}</span>
          <select
            value={query.role ?? ""}
            onChange={(e) => setQuery({ role: (e.target.value || null) as User["role"] | null, page: 1 })}
            className="rounded-md border bg-background px-2 py-1.5"
          >
            <option value="">{t("allRoles")}</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <span className="text-sm text-muted-foreground">{t("count", { count: total })}</span>
        <div className="ms-auto">
          <Can I="export" a="users">
            <ExportMenu filename="users" rows={data?.items ?? []} columns={["name", "email", "role", "createdAt"]} />
          </Can>
        </div>
      </div>
      <DataTable
        mode="server"
        data={data?.items ?? []}
        columns={columns}
        totalPages={data?.meta.totalPages}
        state={tableState}
        onStateChange={onStateChange}
        searchPlaceholder={t("searchPlaceholder")}
      />
    </div>
  );
}
