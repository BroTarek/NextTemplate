/**
 * Next 16 caching with "use cache"
 * ================================
 *
 * With `cacheComponents: true`, nothing is cached unless you opt in.
 * "use cache" caches the RETURN VALUE of this function on the server:
 *
 *  - Cache key = function identity + its arguments (tenantId, locale).
 *    That is why request data (cookies(), headers()) is NOT allowed inside:
 *    read it outside and pass it in as an argument, so it becomes part of the key.
 *  - cacheLife("reference") → custom profile in next.config.ts
 *    (serve from cache for 5 min, revalidate in the background after 1 h).
 *  - cacheTag(...) labels the entry so a mutation can invalidate it precisely:
 *      updateTag("fields:acme")     → in a server action: expire now, and the
 *                                     same request sees fresh data (read-your-writes)
 *      revalidateTag("fields:acme", "max") → from a webhook/route handler:
 *                                     stale-while-revalidate for other users
 *
 * Only cache data that is the SAME for everyone who can see it (reference
 * data like job fields, countries, product catalogue). Per-user data stays
 * uncached (lib/api/server.ts uses cache: "no-store").
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { apiResponseSchema } from "@/lib/api/envelope";

export const fieldSchema = z.object({
  id: z.number(),
  name: z.string(),
  company: z.array(z.string()).default([]),
});
export type JobField = z.infer<typeof fieldSchema>;

export const fieldsTag = (tenantId: string) => `fields:${tenantId}`;

export async function getCachedFields(tenantId: string): Promise<JobField[]> {
  "use cache";
  cacheLife("reference");
  cacheTag("fields", fieldsTag(tenantId));

  // Reference data endpoint: authorised by tenant, not by user, so no cookie needed.
  const res = await fetch(`${process.env.API_URL}/fields`, {
    headers: { "x-tenant-id": tenantId, "api-version": process.env.API_VERSION ?? "1.0", accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Failed to load fields (${res.status})`);
  const body = apiResponseSchema(z.array(fieldSchema)).parse(await res.json());
  return body.data ?? [];
}
