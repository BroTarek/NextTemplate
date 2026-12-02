"use server";
/**
 * Auth server actions: login → (optional MFA) → session; logout.
 *
 * Every action re-validates input with Zod and is rate limited: server actions
 * are public POST endpoints that anyone can call without our UI.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { dotnetFetch } from "@/lib/api/server";
import { ApiEnvelopeError } from "@/lib/api/envelope";
import { clientIp, limits, rateLimit } from "@/lib/security/rate-limit";
import { logger } from "@/lib/observability/logger";
import { MFA_TICKET_COOKIE, REFRESH_COOKIE, cookieOptions, safeCallbackUrl } from "./config";
import { clearAuthCookies, setAuthCookies } from "./tokens";
import type { AuthFormState, AuthTokens, LoginResult } from "./types";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  callbackUrl: z.string().optional(),
});

export async function loginAction(_prev: AuthFormState | null, formData: FormData): Promise<AuthFormState> {
  const t = await getTranslations("Auth");
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: { email } };
  }

  const ip = await clientIp();
  const rl = await rateLimit(`login:${ip}`, limits.login);
  if (!rl.success) {
    const minutes = Math.ceil((rl.resetAt - Date.now()) / 60_000);
    return { error: t("tooManyAttempts", { minutes }), values: { email } };
  }

  let result: LoginResult;
  try {
    result = await dotnetFetch<LoginResult>("/auth/login", {
      method: "POST",
      anonymous: true,
      body: { email: parsed.data.email, password: parsed.data.password },
    });
  } catch (error) {
    if (error instanceof ApiEnvelopeError && error.isValidation) {
      return { fieldErrors: error.errors, values: { email } };
    }
    if (error instanceof ApiEnvelopeError && error.status === 401) {
      // Same message for "unknown email" and "wrong password": don't reveal which accounts exist.
      logger.warn("login.failed", { email, ip });
      return { error: t("invalidCredentials"), values: { email } };
    }
    throw error; // unexpected → error.tsx + Sentry
  }

  const callbackUrl = safeCallbackUrl(parsed.data.callbackUrl);

  if (result.mfaRequired) {
    (await cookies()).set(MFA_TICKET_COOKIE, result.mfaTicket, cookieOptions.mfa);
    redirect(`/mfa?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  await setAuthCookies(result);
  logger.info("login.success", { email });
  redirect(callbackUrl); // throws NEXT_REDIRECT, so it must be outside try/catch
}

const mfaSchema = z.object({
  code: z.string().regex(/^\d{6}$/),
  callbackUrl: z.string().optional(),
});

export async function verifyMfaAction(_prev: AuthFormState | null, formData: FormData): Promise<AuthFormState> {
  const t = await getTranslations("Auth");
  const parsed = mfaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: { code: [t("mfaInvalid")] } };

  const ticket = (await cookies()).get(MFA_TICKET_COOKIE)?.value;
  if (!ticket) redirect("/login?reason=expired");

  const rl = await rateLimit(`mfa:${ticket}`, limits.mfa);
  if (!rl.success) return { error: t("tooManyAttempts", { minutes: 5 }) };

  try {
    const tokens = await dotnetFetch<AuthTokens>("/auth/mfa/verify", {
      method: "POST",
      anonymous: true,
      body: { ticket, code: parsed.data.code },
    });
    await setAuthCookies(tokens);
  } catch (error) {
    if (error instanceof ApiEnvelopeError && (error.status === 401 || error.isValidation)) {
      return { fieldErrors: { code: [t("mfaInvalid")] } };
    }
    throw error;
  }
  redirect(safeCallbackUrl(parsed.data.callbackUrl));
}

export async function logoutAction(): Promise<void> {
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  // NB: refresh_token is scoped to /api/auth, so it is only present here when
  // logout is triggered through /api/auth/logout. The access token is enough
  // for .NET to revoke the session family (it blacklists by session id).
  try {
    await dotnetFetch("/auth/logout", { method: "POST", body: { refreshToken } });
  } catch (error) {
    // Logging out must always succeed locally even if the API is down.
    logger.warn("logout.revoke_failed", { error: String(error) });
  }
  await clearAuthCookies();
  redirect("/login");
}
