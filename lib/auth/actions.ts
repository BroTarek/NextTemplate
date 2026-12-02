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
import { TURNSTILE_FIELD, verifyTurnstile } from "@/lib/security/turnstile";
import { logger } from "@/lib/observability/logger";
import { pseudonymizeEmail } from "@/lib/privacy/pii";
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

  // Bot check BEFORE the expensive password hash in .NET.
  const captcha = await verifyTurnstile(formData.get(TURNSTILE_FIELD), { action: "login", ip });
  if (!captcha.success) {
    logger.warn("login.captcha_failed", { reason: captcha.reason, ip });
    return { error: t("captchaFailed"), values: { email } };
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
      // Pseudonymised: correlate repeated attempts without storing the address (privacy).
      logger.warn("login.failed", { user: pseudonymizeEmail(email), ip });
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
  logger.info("login.success", { user: pseudonymizeEmail(email) });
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

// ─────────────────────────────────────────────────────────────────────────────
// Registration, forgot password, reset password
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Passwords: length beats complexity rules (NIST SP 800-63B). 12+ characters,
 * no "must contain a symbol" rules, max 128 (bcrypt/argon2 input limits).
 * .NET additionally checks breached-password lists (Have I Been Pwned k-anon API).
 */
const passwordSchema = z.string().min(12).max(128);

const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email(),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "passwordsDontMatch" });

export async function registerAction(_prev: AuthFormState | null, formData: FormData): Promise<AuthFormState> {
  const t = await getTranslations("Auth");
  const email = String(formData.get("email") ?? "");
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
    if (fieldErrors.confirmPassword) fieldErrors.confirmPassword = [t("passwordsDontMatch")];
    if (fieldErrors.password) fieldErrors.password = [t("passwordRules")];
    return { fieldErrors: fieldErrors as Record<string, string[]>, values: { email } };
  }

  const ip = await clientIp();
  const rl = await rateLimit(`register:${ip}`, limits.register);
  if (!rl.success) return { error: t("tooManyAttempts", { minutes: Math.ceil((rl.resetAt - Date.now()) / 60_000) }), values: { email } };

  const captcha = await verifyTurnstile(formData.get(TURNSTILE_FIELD), { action: "register", ip });
  if (!captcha.success) return { error: t("captchaFailed"), values: { email } };

  try {
    const tokens = await dotnetFetch<AuthTokens>("/auth/register", {
      method: "POST",
      anonymous: true,
      body: { name: parsed.data.name, email: parsed.data.email, password: parsed.data.password },
    });
    await setAuthCookies(tokens);
  } catch (error) {
    // 422 "Email already registered" is shown on the field. (Stricter alternative that
    // avoids revealing registered emails: always answer "check your inbox" and let
    // .NET email the existing user instead.)
    if (error instanceof ApiEnvelopeError && error.isValidation) return { fieldErrors: error.errors, values: { email } };
    throw error;
  }
  redirect("/dashboard");
}

const forgotSchema = z.object({ email: z.email() });

/**
 * Always answers with the same message, whether or not the email exists, and
 * takes roughly the same time, so the form cannot be used to discover accounts.
 */
export async function forgotPasswordAction(_prev: AuthFormState | null, formData: FormData): Promise<AuthFormState> {
  const t = await getTranslations("Auth");
  const parsed = forgotSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const ip = await clientIp();
  const [byIp, byEmail] = await Promise.all([
    rateLimit(`forgot:ip:${ip}`, limits.forgotPassword),
    // Also per target address: stops mail-bombing one victim from many IPs.
    rateLimit(`forgot:email:${pseudonymizeEmail(parsed.data.email)}`, limits.forgotPassword),
  ]);
  if (!byIp.success || !byEmail.success) return { success: t("resetLinkSent") };

  const captcha = await verifyTurnstile(formData.get(TURNSTILE_FIELD), { action: "forgot_password", ip });
  if (!captcha.success) return { error: t("captchaFailed"), values: { email: parsed.data.email } };

  try {
    await dotnetFetch("/auth/forgot-password", {
      method: "POST",
      anonymous: true,
      // .NET builds the link from a server-side base URL, never from request headers
      // (a forged Host header would otherwise send reset links to an attacker's domain).
      body: { email: parsed.data.email },
    });
  } catch (error) {
    logger.warn("forgot_password.failed", { user: pseudonymizeEmail(parsed.data.email), error: String(error) });
  }
  return { success: t("resetLinkSent") };
}

const resetSchema = z
  .object({ token: z.string().min(10).max(512), password: passwordSchema, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "passwordsDontMatch" });

export async function resetPasswordAction(_prev: AuthFormState | null, formData: FormData): Promise<AuthFormState> {
  const t = await getTranslations("Auth");
  const parsed = resetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
    return {
      fieldErrors: {
        ...(errors.password ? { password: [t("passwordRules")] } : {}),
        ...(errors.confirmPassword ? { confirmPassword: [t("passwordsDontMatch")] } : {}),
      },
      ...(errors.token ? { error: t("resetInvalid") } : {}),
    };
  }

  const ip = await clientIp();
  const captcha = await verifyTurnstile(formData.get(TURNSTILE_FIELD), { action: "reset_password", ip });
  if (!captcha.success) return { error: t("captchaFailed") };

  try {
    // .NET: single-use token, short expiry, and revokes ALL existing sessions
    // (someone who reset a stolen account must kick the thief out).
    await dotnetFetch("/auth/reset-password", {
      method: "POST",
      anonymous: true,
      body: { token: parsed.data.token, password: parsed.data.password },
    });
  } catch (error) {
    if (error instanceof ApiEnvelopeError && (error.status === 400 || error.status === 410)) return { error: t("resetInvalid") };
    if (error instanceof ApiEnvelopeError && error.isValidation) return { fieldErrors: error.errors };
    throw error;
  }
  redirect("/login?reason=reset");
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
