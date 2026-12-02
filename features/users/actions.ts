"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { dotnetFetch } from "@/lib/api/server";
import { requireSession } from "@/lib/auth/session";

export async function toggleFavoriteAction(userId: string, favorite: boolean): Promise<void> {
  await requireSession();
  const { id, value } = z.object({ id: z.string().min(1), value: z.boolean() }).parse({ id: userId, value: favorite });
  await dotnetFetch(`/users/${encodeURIComponent(id)}/favorite`, { method: favorite ? "PUT" : "DELETE", body: { value } });
  revalidatePath("/[locale]/users", "page");
}
