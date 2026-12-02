"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { forgotPasswordAction } from "@/lib/auth/actions";
import type { AuthFormState } from "@/lib/auth/types";
import { AuthField, FormMessage } from "@/components/auth/AuthField";
import { Turnstile } from "@/components/security/Turnstile";

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const [state, formAction, isPending] = useActionState<AuthFormState | null, FormData>(forgotPasswordAction, null);

  // After success the form is replaced by the neutral confirmation (no "email not found").
  if (state?.success) return <FormMessage state={state} />;

  return (
    <form action={formAction} noValidate className="space-y-4">
      <AuthField name="email" type="email" label={t("email")} autoComplete="email" required defaultValue={state?.values?.email} error={state?.fieldErrors?.email?.[0]} />
      <Turnstile action="forgot_password" resetKey={state} />
      <FormMessage state={state} />
      <button type="submit" disabled={isPending} className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50">
        {t("sendResetLink")}
      </button>
    </form>
  );
}
