"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useQueryStates } from "nuqs";
import apiClient from "@/external_api/utils/axios";
import { userKeys } from "./keys";
import { usersSearchParams } from "./search-params";
import type { User, UsersPage, UsersQuery } from "./types";

export { userKeys };

/** Client side of the URL state. `shallow: true` = update the URL without a server round-trip. */
export function useUsersQueryState() {
  return useQueryStates(usersSearchParams, {
    shallow: true,
    history: "replace", // typing in search should not create 20 history entries
    throttleMs: 300, // debounce URL writes while typing
  });
}

export async function fetchUsersPage(query: UsersQuery, signal?: AbortSignal): Promise<UsersPage> {
  const { data } = await apiClient.get("/users", { params: query, ...(signal && { signal }) });
  return { items: data.data, meta: data.meta };
}

/**
 * The query key contains the whole URL state, so each filter/page combination
 * is cached separately and Back/Forward is instant.
 * keepPreviousData keeps the old page on screen while the next one loads
 * (no flash of empty table when paginating).
 */
export function useUsers(query: UsersQuery) {
  return useQuery({
    queryKey: userKeys.list(query),
    queryFn: ({ signal }) => fetchUsersPage(query, signal),
    placeholderData: keepPreviousData,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Optimistic updates (TanStack Query)
// ─────────────────────────────────────────────────────────────────────────────
//
//  onMutate   → cancel in-flight fetches, snapshot the cache, write the
//               expected result immediately (UI updates with zero latency)
//  onError    → put the snapshot back (rollback) — the global handler shows why
//  onSettled  → refetch from the server to replace the guess with the truth
//
type ListSnapshot = [readonly unknown[], UsersPage | undefined][];

function patchUserInLists(queryClient: ReturnType<typeof useQueryClient>, id: string, patch: (u: User) => User | null) {
  queryClient.setQueriesData<UsersPage>({ queryKey: userKeys.lists() }, (page) =>
    page
      ? {
          ...page,
          items: page.items.map((u) => (u.id === id ? patch(u) : u)).filter((u): u is User => u !== null),
        }
      : page,
  );
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["users", "update-role"],
    mutationFn: ({ id, role }: { id: string; role: User["role"] }) =>
      apiClient.patch(`/users/${id}`, { role }, { headers: { "Idempotency-Key": crypto.randomUUID() } }),
    onMutate: async ({ id, role }) => {
      await queryClient.cancelQueries({ queryKey: userKeys.lists() });
      const snapshot: ListSnapshot = queryClient.getQueriesData<UsersPage>({ queryKey: userKeys.lists() });
      patchUserInLists(queryClient, id, (u) => ({ ...u, role }));
      return { snapshot };
    },
    onError: (_error, _vars, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });
    },
  });
}

/**
 * Optimistic delete with "Undo": the row disappears at once; the toast offers
 * Undo for 5 s. The API call is only sent when the toast closes, so Undo never
 * needs a "restore" endpoint.
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["users", "delete"],
    mutationFn: (id: string) => apiClient.delete(`/users/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: userKeys.lists() });
      const snapshot: ListSnapshot = queryClient.getQueriesData<UsersPage>({ queryKey: userKeys.lists() });
      patchUserInLists(queryClient, id, () => null);
      return { snapshot };
    },
    onError: (_e, _id, context) => context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
  });
}

/** Removes the row from the cache now; returns a function that puts it back. */
export function useOptimisticRemove() {
  const queryClient = useQueryClient();
  return (id: string) => {
    const snapshot: ListSnapshot = queryClient.getQueriesData<UsersPage>({ queryKey: userKeys.lists() });
    patchUserInLists(queryClient, id, () => null);
    return () => snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
  };
}
