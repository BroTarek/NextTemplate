"use client";

import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { getDirection } from "@/i18n/routing";
import type { RevenuePoint } from "@/features/dashboard/data";

/**
 * Revenue vs target, 12 months.
 *  - Colours come from design tokens (--chart-1, --chart-2) → correct in dark mode
 *    and per-tenant themes.
 *  - Numbers and months are formatted with Intl (Arabic digits/month names in /ar).
 *  - In RTL the time axis runs right-to-left, like the text.
 *  - Accessibility: the SVG is decorative for screen readers; the same data is
 *    available as a real table (visually hidden), plus a one-sentence summary.
 */
export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const format = useFormatter();
  const t = useTranslations("Dashboard");
  const rtl = getDirection(useLocale() as "en" | "ar" | "fr" | "es") === "rtl";

  const month = (iso: string) => format.dateTime(new Date(`${iso}-01T00:00:00Z`), { month: "short", timeZone: "UTC" });
  const money = (v: number) => format.number(v, { notation: "compact", style: "currency", currency: "EGP" });

  const last = data.at(-1);
  const summary = last ? `${t("revenueTrend")}: ${month(last.month)} ${money(last.revenue)}` : t("revenueTrend");

  return (
    <div>
      <div aria-hidden="true" className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tickFormatter={month} reversed={rtl} stroke="var(--muted-foreground)" fontSize={12} />
            <YAxis tickFormatter={money} orientation={rtl ? "right" : "left"} stroke="var(--muted-foreground)" fontSize={12} width={70} />
            <Tooltip
              formatter={(value: number) => money(value)}
              labelFormatter={(label: string) => month(label)}
              contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }}
            />
            <Area type="monotone" dataKey="revenue" stroke="var(--chart-1)" fill="url(#revenueFill)" strokeWidth={2} />
            <Line type="monotone" dataKey="target" stroke="var(--chart-2)" strokeDasharray="6 4" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only">{summary}</p>
      <table className="sr-only">
        <caption>{t("revenueTrend")}</caption>
        <thead>
          <tr><th scope="col">Month</th><th scope="col">{t("revenue")}</th><th scope="col">Target</th></tr>
        </thead>
        <tbody>
          {data.map((p) => (
            <tr key={p.month}><th scope="row">{month(p.month)}</th><td>{money(p.revenue)}</td><td>{money(p.target)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
