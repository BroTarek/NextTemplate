"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { resetPasswordAction } from "@/lib/auth/actions";
import type { AuthFormState } from "@/lib/auth/types";
import { AuthField, FormMessage } from "@/components/auth/AuthField";
import { Turnstile } from "@/components/security/Turnstile";

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("Auth");
  const [state, formAction, isPending] = useActionState<AuthFormState | null, FormData>(resetPasswordAction, null);

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <AuthField name="password" type="password" label={t("newPassword")} autoComplete="new-password" required minLength={12} hint={t("passwordRules")} error={state?.fieldErrors?.password?.[0]} />
      <AuthField name="confirmPassword" type="password" label={t("confirmPassword")} autoComplete="new-password" required error={state?.fieldErrors?.confirmPassword?.[0]} />
      <Turnstile action="reset_password" resetKey={state} />
      <FormMessage state={state} />
      <button type="submit" disabled={isPending} className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50">
        {t("resetPassword")}
      </button>
    </form>
  );
}
