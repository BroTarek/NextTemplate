"use client";

import { useState } from "react";
import { useLocale, useTimeZone, useTranslations } from "next-intl";
import { exporters, type ExportFormat } from "@/lib/export";
import { track } from "@/lib/analytics";
import { toast } from "@/components/ui/toast";
import { Feature } from "@/lib/flags/FlagsProvider";
import type { Locale } from "@/i18n/routing";

interface ExportMenuProps<T> {
  filename: string;
  rows: T[];
  columns: (keyof T & string)[];
}

/** Export the rows currently shown. Gated by the "exports" ops flag (kill switch). */
export function ExportMenu<T>({ filename, rows, columns }: ExportMenuProps<T>) {
  const t = useTranslations("Common");
  const tUsers = useTranslations("Users");
  const locale = useLocale() as Locale;
  const timeZone = useTimeZone() ?? "Africa/Cairo";
  const [busy, setBusy] = useState<ExportFormat | null>(null);

  const headers = { name: tUsers("name"), email: tUsers("email"), role: tUsers("role"), createdAt: tUsers("createdAt") } as Partial<Record<keyof T & string, string>>;

  async function run(format: ExportFormat) {
    setBusy(format);
    try {
      await exporters[format]({ filename, rows, columns, headers, locale, timeZone, title: filename });
      track("users_exported", { format, rows: rows.length });
    } catch (error) {
      toast.error(String(error));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Feature flag="exports">
      <div role="group" aria-label={t("export")} className="inline-flex overflow-hidden rounded-md border">
        {(["csv", "xlsx", "pdf"] as const).map((format) => (
          <button
            key={format}
            type="button"
            disabled={!!busy || rows.length === 0}
            onClick={() => run(format)}
            aria-busy={busy === format}
            className="border-e px-3 py-1.5 text-sm uppercase last:border-e-0 hover:bg-muted disabled:opacity-50"
          >
            {busy === format ? "…" : format}
          </button>
        ))}
      </div>
    </Feature>
  );
}
