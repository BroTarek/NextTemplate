"use server";

import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { z } from "zod";
import { dotnetFetch } from "@/lib/api/server";
import { ApiEnvelopeError } from "@/lib/api/envelope";
import { requirePermission } from "@/lib/auth/session";
import { fieldsTag, type JobField } from "@/lib/data/fields";
import { limits, rateLimit } from "@/lib/security/rate-limit";
import { createFieldSchema, type CreateFieldInput } from "./schema";

export type CreateFieldState =
  | { ok: true; field: JobField }
  | { ok: false; message?: string | undefined; errors?: Record<string, string[] | undefined> | undefined };

/**
 * Mutation via server action:
 *  1. authorise (the ONLY check that really protects the data besides .NET),
 *  2. rate-limit, 3. validate, 4. call .NET (422 → field errors),
 *  5. updateTag → the cached list in lib/data/fields.ts is expired immediately,
 *     and the page re-render triggered by this action already shows the new field.
 */
export async function createFieldAction(input: CreateFieldInput): Promise<CreateFieldState> {
  const session = await requirePermission("fields:create");

  const rl = await rateLimit(`fields:create:${session.user.id}`, limits.formSubmit);
  if (!rl.success) return { ok: false, message: "Too many requests, slow down." };

  const parsed = createFieldSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };

  try {
    const field = await dotnetFetch<JobField>("/fields", { method: "POST", body: parsed.data });
    const tenantId = (await headers()).get("x-tenant-id") ?? "default";
    updateTag(fieldsTag(tenantId));
    return { ok: true, field };
  } catch (error) {
    if (error instanceof ApiEnvelopeError && error.isValidation) {
      return { ok: false, message: error.message, errors: error.errors };
    }
    throw error;
  }
}
