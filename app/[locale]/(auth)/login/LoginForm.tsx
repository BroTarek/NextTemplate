"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { loginAction } from "@/lib/auth/actions";
import type { AuthFormState } from "@/lib/auth/types";
import { Link } from "@/i18n/navigation";
import { Turnstile } from "@/components/security/Turnstile";

/**
 * Progressive enhancement: a real <form action={serverAction}>, so it works
 * before hydration. useActionState gives pending state + returned errors.
 * Field errors come from Zod (server) or from .NET 422 ValidationProblemDetails.
 */
export function LoginForm({ callbackUrl }: { callbackUrl?: string | undefined }) {
  const t = useTranslations("Auth");
  const [state, formAction, isPending] = useActionState<AuthFormState | null, FormData>(loginAction, null);

  const emailError = state?.fieldErrors?.email?.[0] ?? state?.fieldErrors?.Email?.[0];
  const passwordError = state?.fieldErrors?.password?.[0] ?? state?.fieldErrors?.Password?.[0];

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">{t("email")}</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            defaultValue={state?.values?.email}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? "email-error" : undefined}
            className="w-full rounded-md border border-input bg-background px-3 py-2 aria-invalid:border-destructive"
          />
          {emailError && <p id="email-error" className="text-sm text-destructive">{emailError}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium">{t("password")}</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={!!passwordError}
            aria-describedby={passwordError ? "password-error" : undefined}
            className="w-full rounded-md border border-input bg-background px-3 py-2 aria-invalid:border-destructive"
          />
          {passwordError && <p id="password-error" className="text-sm text-destructive">{passwordError}</p>}
        </div>

        <Link href="/forgot-password" className="block text-end text-sm underline-offset-4 hover:underline">
          {t("forgotPassword")}
        </Link>

        {/* Bot check; a fresh token after every submission (resetKey) */}
        <Turnstile action="login" resetKey={state} />

        {/* role="alert" announces the error to screen readers immediately */}
        {state?.error && (
          <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50"
        >
          {isPending ? t("signingIn") : t("signIn")}
        </button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t("or")}
        <span className="h-px flex-1 bg-border" />
      </div>

      {/* Plain link: SSO is a full-page redirect to the identity provider */}
      <a
        href={`/api/auth/sso/start?callbackUrl=${encodeURIComponent(callbackUrl ?? "/dashboard")}`}
        className="block w-full rounded-md border px-4 py-2 text-center font-medium hover:bg-muted"
      >
        {t("signInWithMicrosoft")}
      </a>

      <Link href="/register" className="block text-center text-sm underline-offset-4 hover:underline">
        {t("noAccount")}
      </Link>
    </div>
  );
}
