"use client";

import { Toaster as SonnerToaster, toast } from "sonner";
import { useTheme } from "next-themes";
import { useLocale } from "next-intl";
import { getDirection } from "@/i18n/routing";

/**
 * Toast notifications (sonner).
 *
 *   toast.success("Saved");
 *   toast.error("Could not save", { description: err.message });
 *   toast("User deleted", { action: { label: "Undo", onClick: restore } });
 *   toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Failed" });
 *
 * Accessibility: sonner renders an aria-live region (polite; errors assertive),
 * pauses on hover/focus, and is dismissible with Escape. Keep messages short;
 * never put the ONLY copy of important information in a toast (it disappears).
 *
 * Toasts are for outcomes of the user's own actions. API failures that block
 * the page use the global error modal (external_api/ErrorModal.tsx).
 */
export function Toaster() {
  const { resolvedTheme } = useTheme();
  const locale = useLocale();
  const rtl = getDirection(locale) === "rtl";
  return (
    <SonnerToaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      dir={rtl ? "rtl" : "ltr"}
      position={rtl ? "bottom-left" : "bottom-right"}
      richColors
      closeButton
      duration={5000}
    />
  );
}

export { toast };
