"use server";
/**
 * "Delete my account": right to erasure (GDPR Art. 17; PDPL).
 *
 *  - Re-authentication: the password is required even though the user is
 *    signed in (a stolen session or an unlocked laptop must not be enough).
 *  - Grace period: .NET deactivates now and purges after 30 days; signing in
 *    during that window cancels. Legal holds (invoices, tax records) are kept
 *    for their statutory period and documented in the privacy policy.
 *  - All sessions are revoked and the user is signed out here.
 */
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { dotnetFetch } from "@/lib/api/server";
import { ApiEnvelopeError } from "@/lib/api/envelope";
import { requireSession } from "@/lib/auth/session";
import { clearAuthCookies } from "@/lib/auth/tokens";
import { limits, rateLimit } from "@/lib/security/rate-limit";
import { logger } from "@/lib/observability/logger";
import { pseudonymizeEmail } from "./pii";

export interface DeleteAccountState {
  error?: string | undefined;
}

const schema = z.object({ email: z.string().trim(), password: z.string().min(1) });

export async function deleteAccountAction(_prev: DeleteAccountState | null, formData: FormData): Promise<DeleteAccountState> {
  const session = await requireSession();
  const t = await getTranslations("Auth");
  const parsed = schema.safeParse(Object.fromEntries(formData));

  // Typing your own email is the "are you sure?" step (GitHub-style), not a security check.
  if (!parsed.success || parsed.data.email.toLowerCase() !== session.user.email.toLowerCase()) {
    return { error: t("invalidCredentials") };
  }

  const rl = await rateLimit(`delete-account:${session.user.id}`, limits.login);
  if (!rl.success) return { error: t("tooManyAttempts", { minutes: 15 }) };

  try {
    await dotnetFetch("/me", { method: "DELETE", body: { password: parsed.data.password } });
  } catch (error) {
    if (error instanceof ApiEnvelopeError && (error.status === 401 || error.status === 403)) {
      return { error: t("invalidCredentials") };
    }
    throw error;
  }

  logger.info("account.deletion_scheduled", { user: pseudonymizeEmail(session.user.email) });
  await clearAuthCookies();
  redirect("/?accountDeleted=1");
}
