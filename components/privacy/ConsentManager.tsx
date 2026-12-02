"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { announce } from "@/components/a11y/LiveAnnouncer";
import {
  closeConsentPreferences,
  getConsent,
  isPreferencesOpen,
  openConsentPreferences,
  saveConsent,
  subscribeConsent,
  type ConsentCategory,
} from "@/lib/privacy/consent";
import { applyConsent } from "@/lib/privacy/effects";

const getServerSnapshot = () => null;

/**
 * Cookie banner + preferences dialog.
 *
 * Banner: shown until the visitor decides. "Accept all", "Reject all" and
 * "Customize" have equal weight: regulators (CNIL, EDPB) treat a hidden or
 * greyed-out "reject" as invalid consent.
 * Dialog: per-category switches, reachable any time from the footer link
 * "Cookie settings" and from /settings/privacy.
 */
export function ConsentManager() {
  const t = useTranslations("Privacy");
  const consent = useSyncExternalStore(subscribeConsent, getConsent, getServerSnapshot);
  const open = useSyncExternalStore(subscribeConsent, isPreferencesOpen, () => false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  // Apply the stored choice on load and every time it changes.
  useEffect(() => applyConsent(consent), [consent]);

  const decide = (choice: Record<ConsentCategory, boolean>) => {
    saveConsent(choice);
    toast.success(t("consentUpdated"));
    announce(t("consentUpdated"));
  };

  if (!mounted) return null; // the cookie is only readable in the browser

  return (
    <>
      {!consent && !open && (
        <section
          aria-labelledby="consent-title"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-2xl space-y-3 rounded-xl border bg-popover p-4 shadow-xl"
        >
          <h2 id="consent-title" className="font-semibold">{t("bannerTitle")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("bannerBody")}{" "}
            <Link href="/privacy" className="underline underline-offset-4">
              {t("cookieSettings")}
            </Link>
          </p>
          <div className="flex flex-wrap gap-2">
            {/* Equal prominence for accept and reject */}
            <Button variant="outline" onClick={() => decide({ analytics: false, replays: false })}>{t("rejectAll")}</Button>
            <Button variant="outline" onClick={() => decide({ analytics: true, replays: true })}>{t("acceptAll")}</Button>
            <Button variant="ghost" onClick={openConsentPreferences}>{t("customize")}</Button>
          </div>
        </section>
      )}

      <PreferencesDialog
        open={open}
        initial={{ analytics: consent?.analytics ?? false, replays: consent?.replays ?? false }}
        onSave={decide}
      />
    </>
  );
}

function PreferencesDialog({
  open,
  initial,
  onSave,
}: {
  open: boolean;
  initial: Record<ConsentCategory, boolean>;
  onSave: (choice: Record<ConsentCategory, boolean>) => void;
}) {
  const t = useTranslations("Privacy");
  const [choice, setChoice] = useState(initial);
  useEffect(() => {
    if (open) setChoice(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when the dialog opens
  }, [open]);

  const rows: { key: ConsentCategory | "necessary"; title: string; description: string }[] = [
    { key: "necessary", title: t("necessary"), description: t("necessaryDesc") },
    { key: "analytics", title: t("analytics"), description: t("analyticsDesc") },
    { key: "replays", title: t("replays"), description: t("replaysDesc") },
  ];

  return (
    <Dialog
      open={open}
      onClose={closeConsentPreferences}
      title={t("cookieSettings")}
      footer={
        <>
          <Button variant="outline" onClick={() => onSave({ analytics: false, replays: false })}>{t("rejectAll")}</Button>
          <Button onClick={() => onSave(choice)}>{t("save")}</Button>
        </>
      }
    >
      <ul className="space-y-4">
        {rows.map((row) => (
          <ConsentRow
            key={row.key}
            title={row.title}
            description={row.description}
            checked={row.key === "necessary" ? true : choice[row.key]}
            disabled={row.key === "necessary"}
            onChange={(value) => row.key !== "necessary" && setChoice((c) => ({ ...c, [row.key]: value }))}
          />
        ))}
      </ul>
    </Dialog>
  );
}

function ConsentRow({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}) {
  const labelId = useId();
  const descId = useId();
  return (
    <li className="flex items-start justify-between gap-4">
      <div>
        <p id={labelId} className="font-medium">{title}</p>
        <p id={descId} className="text-sm text-muted-foreground">{description}</p>
      </div>
      {/* role="switch" + aria-checked: announced as "on/off" by screen readers */}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="relative mt-1 h-6 w-11 shrink-0 rounded-full bg-muted transition-colors aria-checked:bg-primary disabled:opacity-60"
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 size-5 rounded-full bg-background shadow transition-all ${checked ? "end-0.5" : "start-0.5"}`}
        />
      </button>
    </li>
  );
}
