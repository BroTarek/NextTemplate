"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { verifyMfaAction } from "@/lib/auth/actions";
import type { AuthFormState } from "@/lib/auth/types";

export function MfaForm({ callbackUrl }: { callbackUrl?: string | undefined }) {
  const t = useTranslations("Auth");
  const [state, formAction, isPending] = useActionState<AuthFormState | null, FormData>(verifyMfaAction, null);
  const codeError = state?.fieldErrors?.code?.[0];

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
      <label htmlFor="code" className="text-sm font-medium">{t("mfaCode")}</label>
      <input
        id="code"
        name="code"
        // One-time-code lets iOS/Android autofill the code from SMS/authenticator.
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="\d{6}"
        maxLength={6}
        required
        autoFocus
        dir="ltr" // digits stay left-to-right even in Arabic
        aria-invalid={!!codeError}
        aria-describedby={codeError ? "code-error" : undefined}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-center font-mono text-2xl tracking-[0.5em]"
      />
      {codeError && <p id="code-error" role="alert" className="text-sm text-destructive">{codeError}</p>}
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50"
      >
        {t("verify")}
      </button>
    </form>
  );
}
