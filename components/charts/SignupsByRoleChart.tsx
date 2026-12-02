"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useFormatter, useTranslations } from "next-intl";
import type { RoleCount } from "@/features/dashboard/data";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

/**
 * Horizontal bars with the value printed on each bar: readable without colour
 * perception and without hovering (WCAG 1.4.1 + touch devices).
 */
export function SignupsByRoleChart({ data }: { data: RoleCount[] }) {
  const format = useFormatter();
  const t = useTranslations("Dashboard");
  return (
    <div>
      <div aria-hidden="true" className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 16, right: 32 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="role" stroke="var(--muted-foreground)" fontSize={12} width={70} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {data.map((d, i) => <Cell key={d.role} fill={COLORS[i % COLORS.length]} />)}
              <LabelList dataKey="count" position="right" formatter={(v: number) => format.number(v)} fill="var(--foreground)" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only" aria-label={t("signupsByRole")}>
        {data.map((d) => <li key={d.role}>{d.role}: {format.number(d.count)}</li>)}
      </ul>
    </div>
  );
}
