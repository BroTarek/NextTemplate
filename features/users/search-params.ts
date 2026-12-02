/**
 * URL state for the users table (nuqs)
 * ====================================
 *
 * Filters, sorting and pagination live in the URL, not in useState:
 *
 *   /users?q=sara&role=manager&sort=-createdAt&page=3
 *
 *  ✓ survives refresh and the back button
 *  ✓ shareable: paste the link to a colleague, they see the same view
 *  ✓ the server can read it and prefetch exactly that page
 *
 * The SAME parsers are used on the server (createSearchParamsCache) and the
 * client (useQueryStates), so both sides agree on defaults and types.
 * Default values are omitted from the URL (clean links).
 */
import {
  createSearchParamsCache,
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";
import { ROLES } from "@/lib/authz/types";

export const PAGE_SIZES = [10, 25, 50, 100] as const;

export const usersSearchParams = {
  q: parseAsString.withDefault(""),
  role: parseAsStringLiteral(ROLES),
  sort: parseAsString.withDefault("name"), // "name" asc, "-createdAt" desc
  page: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger.withDefault(25),
};

/** Server: `const { q, page } = usersSearchParamsCache.parse(await searchParams)` */
export const usersSearchParamsCache = createSearchParamsCache(usersSearchParams);

/** Build links: serializeUsersUrl("/users", { role: "admin", page: 1 }) */
export const serializeUsersUrl = createSerializer(usersSearchParams);

/** "-createdAt" ⇄ TanStack Table SortingState */
export function sortToSorting(sort: string) {
  if (!sort) return [];
  return [{ id: sort.replace(/^-/, ""), desc: sort.startsWith("-") }];
}
export function sortingToSort(sorting: { id: string; desc: boolean }[]) {
  const first = sorting[0];
  return first ? `${first.desc ? "-" : ""}${first.id}` : "";
}
