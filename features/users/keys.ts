import { createKeys } from "@/external_api/features/queryKeys";

/**
 * Query keys live in a plain module (not the "use client" hooks file) so the
 * server page can prefetch with exactly the same key the client reads.
 */
export const userKeys = createKeys("users");
