"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { AuthField, FormMessage } from "@/components/auth/AuthField";
import { openConsentPreferences } from "@/lib/privacy/consent";
import { deleteAccountAction, type DeleteAccountState } from "@/lib/privacy/actions";

/** Self-service data rights: consent, access/portability, erasure. */
export function DataRightsPanel({ email }: { email: string }) {
  const t = useTranslations("Privacy");
  const [preparing, setPreparing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="space-y-6">
      <section aria-labelledby="consent-heading" className="space-y-2 rounded-xl border p-4">
        <h2 id="consent-heading" className="font-semibold">{t("cookieSettings")}</h2>
        <Button variant="outline" onClick={openConsentPreferences}>{t("customize")}</Button>
      </section>

      <section aria-labelledby="download-heading" className="space-y-2 rounded-xl border p-4">
        <h2 id="download-heading" className="font-semibold">{t("downloadTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("downloadBody")}</p>
        {/* A plain link: the browser streams the file from /api/me/export */}
        <a
          href="/api/me/export"
          download
          onClick={() => {
            setPreparing(true);
            setTimeout(() => setPreparing(false), 4000);
          }}
          aria-busy={preparing}
          className="inline-block rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
        >
          {preparing ? t("downloadPreparing") : t("downloadButton")}
        </a>
      </section>

      <section aria-labelledby="delete-heading" className="space-y-2 rounded-xl border border-destructive/40 p-4">
        <h2 id="delete-heading" className="font-semibold text-destructive">{t("deleteTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("deleteBody")}</p>
        <Button variant="destructive" onClick={() => setDeleteOpen(true)}>{t("deleteButton")}</Button>
      </section>

      <DeleteAccountDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} email={email} />
    </div>
  );
}

function DeleteAccountDialog({ open, onClose, email }: { open: boolean; onClose: () => void; email: string }) {
  const t = useTranslations("Privacy");
  const auth = useTranslations("Auth");
  const common = useTranslations("Common");
  const [state, formAction, isPending] = useActionState<DeleteAccountState | null, FormData>(deleteAccountAction, null);

  return (
    <Dialog open={open} onClose={onClose} role="alertdialog" title={t("deleteConfirmTitle")} description={t("deleteConfirmBody")}>
      <form action={formAction} className="space-y-4">
        <AuthField name="email" type="email" label={auth("email")} autoComplete="off" placeholder={email} required />
        <AuthField name="password" type="password" label={auth("password")} autoComplete="current-password" required />
        <FormMessage state={state} />
        <div className="flex justify-end gap-2">
          {/* Cancel first and focused: a stray Enter never deletes an account */}
          <Button type="button" variant="outline" onClick={onClose} autoFocus>{common("cancel")}</Button>
          <Button type="submit" variant="destructive" disabled={isPending}>{t("deleteButton")}</Button>
        </div>
      </form>
    </Dialog>
  );
}
