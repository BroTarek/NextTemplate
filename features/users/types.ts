import { z } from "zod";
import { ROLES } from "@/lib/authz/types";

/** Runtime-validated shape of a user from the .NET API (see lib/api/schema.d.ts for the generated types). */
export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: z.enum(ROLES),
  department: z.string().default(""),
  isFavorite: z.boolean().default(false),
  createdAt: z.iso.datetime({ offset: true }), // UTC ISO-8601 from DateTimeOffset
  lastSeenAt: z.iso.datetime({ offset: true }).nullable(),
});
export type User = z.infer<typeof userSchema>;

export interface UsersPage {
  items: User[];
  meta: { page: number; pageSize: number; totalCount: number; totalPages: number };
}

export interface UsersQuery {
  q: string;
  role: string | null;
  page: number;
  pageSize: number;
  sort: string; // "name" | "-createdAt"…
}
