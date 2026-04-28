"use client";

import { useAppSelector } from "@/store/hooks";
import { downloadCsv, rowsToCsv } from "@/lib/csv";

export default function ExportButton() {
  const { data, selected, activeMetric, yearRange } = useAppSelector((s) => s.facts);
  const rows = data?.metrics[activeMetric]?.rows ?? [];
  const filtered = yearRange
    ? rows.filter((r) => r.fy >= yearRange[0] && r.fy <= yearRange[1])
    : rows;

  const disabled = !data || !selected || filtered.length === 0;

  const onClick = () => {
    if (disabled || !selected || !data) return;
    const csv = rowsToCsv(selected.ticker, activeMetric, filtered);
    const fname = `${selected.ticker}_${activeMetric}_${filtered[0].fy}-${filtered[filtered.length - 1].fy}.csv`;
    downloadCsv(fname, csv);
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path d="M10 3a1 1 0 011 1v7.586l2.293-2.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 11.586V4a1 1 0 011-1z" />
        <path d="M3 15a1 1 0 011 1v1h12v-1a1 1 0 112 0v2a1 1 0 01-1 1H3a1 1 0 01-1-1v-2a1 1 0 011-1z" />
      </svg>
      Export CSV
    </button>
  );
}
