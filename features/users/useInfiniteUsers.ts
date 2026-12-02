"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { userKeys } from "./keys";
import { fetchUsersPage } from "./hooks";

/**
 * Infinite scrolling with useInfiniteQuery
 * ========================================
 *
 * Pages are stored together under one key: data.pages = [page1, page2, …].
 * getNextPageParam reads the pagination meta to decide whether there is more.
 * Refetching (e.g. after a mutation) refetches every loaded page in order,
 * so the list stays consistent.
 *
 * `maxPages` caps memory on very long sessions: older pages are dropped from
 * the cache (and refetched with getPreviousPageParam if the user scrolls back).
 *
 * For cursor-based .NET endpoints (better for live data: no duplicates when
 * rows are inserted), return `meta.nextCursor` and use it as the page param.
 */
export function useInfiniteUsers(q: string, pageSize = 50) {
  return useInfiniteQuery({
    queryKey: [...userKeys.lists(), "infinite", { q, pageSize }],
    queryFn: ({ pageParam, signal }) =>
      fetchUsersPage({ q, role: null, sort: "name", page: pageParam, pageSize }, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
    getPreviousPageParam: (first) => (first.meta.page > 1 ? first.meta.page - 1 : undefined),
    maxPages: 20,
  });
}
