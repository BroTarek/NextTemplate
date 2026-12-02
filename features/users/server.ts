/** Server-side user queries (server components only). */
import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { dotnetFetch, dotnetFetchPaginated } from "@/lib/api/server";
import { ApiEnvelopeError } from "@/lib/api/envelope";
import { userSchema, type User, type UsersPage, type UsersQuery } from "./types";

/**
 * React cache(): generateMetadata and the page both call getUser(id) during
 * the same request; the API is hit once. (Per request only, not across users.)
 */
export const getUser = cache(async (id: string): Promise<User> => {
  try {
    return userSchema.parse(await dotnetFetch<unknown>(`/users/${encodeURIComponent(id)}`));
  } catch (error) {
    if (error instanceof ApiEnvelopeError && error.status === 404) notFound();
    throw error;
  }
});

export async function getUsersPage(query: UsersQuery): Promise<UsersPage> {
  const params = new URLSearchParams({
    q: query.q,
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
    ...(query.role ? { role: query.role } : {}),
  });
  return dotnetFetchPaginated<User>(`/users?${params}`);
}
