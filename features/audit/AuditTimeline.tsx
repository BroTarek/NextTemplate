import { getFormatter, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/ui/empty-state";
import type { AuditEntry } from "./types";

const ICON: Record<AuditEntry["action"], string> = { created: "➕", updated: "✏️", deleted: "🗑️", login: "🔑" };

function show(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

/**
 * Audit trail UI: who did what, when, to which record, and exactly which
 * fields changed (before → after). Days are grouped; times are in the
 * viewer's time zone; each entry carries its correlation ID for support.
 */
export async function AuditTimeline({ entries }: { entries: AuditEntry[] }) {
  const t = await getTranslations("Audit");
  const format = await getFormatter();
  if (entries.length === 0) return <EmptyState title={t("empty")} />;

  const byDay = Object.groupBy(entries, (e) => format.dateTime(new Date(e.at), "short"));

  return (
    <div className="space-y-8">
      {Object.entries(byDay).map(([day, items]) => (
        <section key={day} aria-labelledby={`day-${day}`}>
          <h2 id={`day-${day}`} className="mb-3 text-sm font-semibold text-muted-foreground">{day}</h2>
          <ol className="relative space-y-4 border-s ps-6">
            {items!.map((entry) => (
              <li key={entry.id} className="relative">
                <span aria-hidden="true" className="absolute -start-[34px] grid size-6 place-items-center rounded-full border bg-background text-xs">
                  {ICON[entry.action]}
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm">{t(entry.action, { actor: entry.actor.name, entity: entry.entity.label })}</p>
                  <time dateTime={entry.at} className="text-xs text-muted-foreground">
                    {format.dateTime(new Date(entry.at), "time")}
                  </time>
                </div>

                {entry.changes.length > 0 && (
                  <details className="mt-2 rounded-md border">
                    <summary className="cursor-pointer px-3 py-1.5 text-xs text-muted-foreground">
                      {t("changes", { count: entry.changes.length })}
                    </summary>
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-t bg-muted/50">
                          <th scope="col" className="px-3 py-1 text-start">{t("field")}</th>
                          <th scope="col" className="px-3 py-1 text-start">{t("before")}</th>
                          <th scope="col" className="px-3 py-1 text-start">{t("after")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.changes.map((c) => (
                          <tr key={c.field} className="border-t">
                            <th scope="row" className="px-3 py-1 text-start font-mono font-normal">{c.field}</th>
                            {/* <del>/<ins> carry meaning for screen readers, not just colour */}
                            <td className="px-3 py-1"><del className="text-destructive">{show(c.before)}</del></td>
                            <td className="px-3 py-1"><ins className="text-success no-underline">{show(c.after)}</ins></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                )}

                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  <bdi>{entry.ip}</bdi> · ref {entry.correlationId.slice(0, 8)}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
