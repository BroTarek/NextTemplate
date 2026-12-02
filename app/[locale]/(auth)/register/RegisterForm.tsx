"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { registerAction } from "@/lib/auth/actions";
import type { AuthFormState } from "@/lib/auth/types";
import { AuthField, FormMessage } from "@/components/auth/AuthField";
import { Turnstile } from "@/components/security/Turnstile";

export function RegisterForm() {
  const t = useTranslations("Auth");
  const [state, formAction, isPending] = useActionState<AuthFormState | null, FormData>(registerAction, null);
  const err = (k: string) => state?.fieldErrors?.[k]?.[0] ?? state?.fieldErrors?.[k.charAt(0).toUpperCase() + k.slice(1)]?.[0];

  return (
    <form action={formAction} noValidate className="space-y-4">
      <AuthField name="name" label={t("name")} autoComplete="name" required error={err("name")} />
      <AuthField name="email" type="email" label={t("email")} autoComplete="email" required defaultValue={state?.values?.email} error={err("email")} />
      {/* autoComplete="new-password" lets password managers generate a strong one */}
      <AuthField name="password" type="password" label={t("password")} autoComplete="new-password" required minLength={12} hint={t("passwordRules")} error={err("password")} />
      <AuthField name="confirmPassword" type="password" label={t("confirmPassword")} autoComplete="new-password" required error={err("confirmPassword")} />
      <Turnstile action="register" resetKey={state} />
      <FormMessage state={state} />
      <button type="submit" disabled={isPending} className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50">
        {isPending ? t("creatingAccount") : t("createAccount")}
      </button>
    </form>
  );
}
