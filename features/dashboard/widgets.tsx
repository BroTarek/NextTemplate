import { getFormatter, getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth/session";
import { RevenueChart, SignupsByRoleChart } from "@/components/charts/lazy";
import { getKpis, getRecentActivity, getRevenueSeries, getSignupsByRole } from "./data";

/** Async server components: each one suspends until ITS data is ready. */

export async function Welcome() {
  const session = await getSession(); // reads cookies → dynamic → must be inside <Suspense>
  const t = await getTranslations("Dashboard");
  return <p className="text-muted-foreground">{t("welcome", { name: session?.user.name ?? "" })}</p>;
}

export async function KpiCards() {
  const [kpis, t, format] = await Promise.all([getKpis(), getTranslations("Dashboard"), getFormatter()]);
  const cards = [
    { label: t("revenue"), value: format.number(kpis.revenue, "egp"), change: kpis.revenueChange },
    { label: t("activeUsers"), value: format.number(kpis.activeUsers, "compact"), change: kpis.activeUsersChange },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map((c) => (
        <div key={c.label} className="rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">{c.label}</p>
          <p className="text-2xl font-bold">{c.value}</p>
          {/* colour + sign + text: never colour alone (WCAG 1.4.1) */}
          <p className={c.change >= 0 ? "text-sm text-success" : "text-sm text-destructive"}>
            {c.change >= 0 ? "▲" : "▼"} {format.number(Math.abs(c.change), "percent")}
          </p>
        </div>
      ))}
      <p className="text-xs text-muted-foreground sm:col-span-2">
        {t("updatedAt", { time: format.relativeTime(new Date(kpis.updatedAt)) })}
      </p>
    </div>
  );
}

export async function RevenueWidget() {
  const [series, t] = await Promise.all([getRevenueSeries(), getTranslations("Dashboard")]);
  return (
    <figure className="rounded-xl border p-4">
      <figcaption className="mb-2 font-medium">{t("revenueTrend")}</figcaption>
      <RevenueChart data={series} />
    </figure>
  );
}

export async function SignupsWidget() {
  const [data, t] = await Promise.all([getSignupsByRole(), getTranslations("Dashboard")]);
  return (
    <figure className="rounded-xl border p-4">
      <figcaption className="mb-2 font-medium">{t("signupsByRole")}</figcaption>
      <SignupsByRoleChart data={data} />
    </figure>
  );
}

export async function RecentActivity() {
  const [items, t, format] = await Promise.all([getRecentActivity(), getTranslations("Audit"), getFormatter()]);
  return (
    <ul className="divide-y rounded-xl border">
      {items.map((item) => (
        <li key={item.id} className="flex justify-between gap-4 p-3 text-sm">
          <span>{t(item.action, { actor: item.actor, entity: item.entity })}</span>
          <time dateTime={item.at} className="shrink-0 text-muted-foreground">
            {format.relativeTime(new Date(item.at))}
          </time>
        </li>
      ))}
    </ul>
  );
}
