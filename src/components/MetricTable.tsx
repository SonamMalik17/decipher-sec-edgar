"use client";

import type { MetricRow } from "@/types/sec";
import { formatFullCurrency, formatPercent } from "@/lib/format";

type Props = {
  rows: MetricRow[];
};

export default function MetricTable({ rows }: Props) {
  if (!rows.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 p-6 text-sm text-slate-500">
        No filings match this range.
      </div>
    );
  }

  const sorted = [...rows].sort((a, b) => b.fy - a.fy);

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <Th>Fiscal Year</Th>
            <Th>Period End</Th>
            <Th>Form</Th>
            <Th className="text-right">Value</Th>
            <Th className="text-right">YoY</Th>
            <Th>Filed</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {sorted.map((r, idx) => {
            const next = sorted[idx + 1];
            const yoy = next && next.value !== 0 ? (r.value - next.value) / Math.abs(next.value) : null;
            const yoyColor = yoy === null ? "text-slate-400" : yoy >= 0 ? "text-emerald-700" : "text-rose-600";
            return (
              <tr key={`${r.fy}-${r.end}`}>
                <Td className="font-semibold text-slate-900">{r.fy}</Td>
                <Td className="text-slate-600">{r.end}</Td>
                <Td>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono font-medium text-slate-700">
                    {r.form}
                  </span>
                </Td>
                <Td className="text-right font-mono text-slate-900">
                  {formatFullCurrency(r.value, r.unit)}
                </Td>
                <Td className={`text-right font-mono ${yoyColor}`}>
                  {yoy === null ? "—" : formatPercent(yoy)}
                </Td>
                <Td className="text-slate-500">{r.filed}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const Th = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <th
    className={`px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 ${className}`}
  >
    {children}
  </th>
);

const Td = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <td className={`whitespace-nowrap px-4 py-2.5 ${className}`}>{children}</td>
);
