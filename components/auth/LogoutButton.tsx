"use client";

import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";
import { logoutAction } from "@/lib/auth/actions";
import { useQueryClient } from "@tanstack/react-query";
import { resetAnalytics } from "@/lib/analytics";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="w-full rounded-md px-3 py-2 text-start text-sm hover:bg-muted">
      {label}
    </button>
  );
}

/** A form (not an onClick) so logout works even before JavaScript loads. */
export function LogoutButton() {
  const t = useTranslations("Nav");
  const queryClient = useQueryClient();
  return (
    <form
      action={async () => {
        // Nothing from this user may survive on a shared computer:
        queryClient.clear(); // TanStack cache
        resetAnalytics(); // analytics identity
        navigator.serviceWorker?.controller?.postMessage("logout"); // pages cached for offline use
        await logoutAction();
      }}
    >
      <SubmitButton label={t("logout")} />
    </form>
  );
}
