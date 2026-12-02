import { z } from "zod";

/**
 * Shared by the client form (instant feedback) and the server action (trust
 * boundary). It lives in its own module because a "use server" file may only
 * export async functions.
 */
export const createFieldSchema = z.object({ name: z.string().trim().min(2).max(80) });
export type CreateFieldInput = z.infer<typeof createFieldSchema>;
