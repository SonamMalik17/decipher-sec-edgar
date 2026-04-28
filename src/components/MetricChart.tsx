"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MetricRow } from "@/types/sec";
import { formatFullCurrency, formatLargeNumber } from "@/lib/format";

type Props = {
  rows: MetricRow[];
  label: string;
};

export default function MetricChart({ rows, label }: Props) {
  if (!rows.length) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-500">
        No data points to chart for this range.
      </div>
    );
  }

  const data = rows.map((r) => ({
    fy: String(r.fy),
    value: r.value,
    unit: r.unit,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="fy"
            tick={{ fontSize: 12, fill: "#475569" }}
            tickLine={false}
            axisLine={{ stroke: "#cbd5e1" }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#475569" }}
            tickFormatter={(v: number) => formatLargeNumber(v)}
            tickLine={false}
            axisLine={{ stroke: "#cbd5e1" }}
            width={70}
          />
          <Tooltip
            cursor={{ fill: "rgba(16,185,129,0.08)" }}
            contentStyle={{
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              fontSize: 13,
            }}
            formatter={(value, _name, item) => {
              const numeric = typeof value === "number" ? value : Number(value);
              const unit =
                (item as { payload?: { unit?: string } } | undefined)?.payload?.unit ?? "USD";
              return [formatFullCurrency(numeric, unit), label];
            }}
            labelFormatter={(v) => `FY ${v}`}
          />
          <Bar
            dataKey="value"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
            maxBarSize={64}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
