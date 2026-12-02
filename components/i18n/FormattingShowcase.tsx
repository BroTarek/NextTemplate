import { getFormatter, getNow, getTimeZone, getTranslations } from "next-intl/server";

/**
 * Server component showing every kind of locale-aware formatting.
 * Render it at /ar to see Arabic-Indic digits, RTL lists and Arabic plurals.
 */
export async function FormattingShowcase() {
  const format = await getFormatter();
  const t = await getTranslations("Users");
  const now = await getNow();
  const timeZone = await getTimeZone();

  const createdAtUtc = "2026-12-02T08:30:00Z"; // from the .NET API, always UTC
  const lastSeenUtc = new Date(now.getTime() - 3 * 3600_000);

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      <dt className="text-muted-foreground">Plural (0 / 1 / 2 / 5 / 11)</dt>
      <dd>{[0, 1, 2, 5, 11].map((count) => t("count", { count })).join(" · ")}</dd>

      <dt className="text-muted-foreground">Date (named format)</dt>
      <dd>{format.dateTime(new Date(createdAtUtc), "short")}</dd>

      <dt className="text-muted-foreground">Date + time in {timeZone}</dt>
      <dd>{format.dateTime(new Date(createdAtUtc), "long")}</dd>

      <dt className="text-muted-foreground">Relative time</dt>
      <dd>{t("lastSeen", { when: format.relativeTime(lastSeenUtc, now) })}</dd>

      <dt className="text-muted-foreground">Currency</dt>
      <dd>{format.number(1234567.5, "egp")}</dd>

      <dt className="text-muted-foreground">Compact number</dt>
      <dd>{format.number(1_250_000, "compact")}</dd>

      <dt className="text-muted-foreground">Percent</dt>
      <dd>{format.number(0.256, "percent")}</dd>

      <dt className="text-muted-foreground">List</dt>
      <dd>{format.list(["Ali", "Sara", "Omar"], "enumeration")}</dd>
    </dl>
  );
}
