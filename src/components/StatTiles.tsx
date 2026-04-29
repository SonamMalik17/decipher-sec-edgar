"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/store/hooks";
import { formatLargeNumber, formatPercent } from "@/lib/format";

export default function StatTiles() {
  const { data, activeMetric, yearRange } = useAppSelector((s) => s.facts);

  const stats = useMemo(() => {
    if (!data) return null;
    const all = data.metrics[activeMetric]?.rows ?? [];
    const rows = yearRange
      ? all.filter((r) => r.fy >= yearRange[0] && r.fy <= yearRange[1])
      : all;
    if (!rows.length) return null;

    const sorted = [...rows].sort((a, b) => a.fy - b.fy);
    const latest = sorted[sorted.length - 1];
    const prev = sorted[sorted.length - 2];
    const peak = sorted.reduce((a, b) => (b.value > a.value ? b : a));
    const yoy = prev && prev.value !== 0 ? (latest.value - prev.value) / Math.abs(prev.value) : null;

    return { latest, peak, yoy, count: rows.length };
  }, [data, activeMetric, yearRange]);

  if (!stats) return null;

  const { latest, peak, yoy, count } = stats;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Tile label={`Latest (FY ${latest.fy})`} value={formatLargeNumber(latest.value, latest.unit)} />
      <Tile
        label="Year-over-year"
        value={yoy === null ? "—" : formatPercent(yoy)}
        accent={yoy === null ? "neutral" : yoy >= 0 ? "positive" : "negative"}
      />
      <Tile label={`Peak (FY ${peak.fy})`} value={formatLargeNumber(peak.value, peak.unit)} />
      <Tile label="Reporting periods" value={String(count)} />
    </div>
  );
}

function Tile({
  label,
  value,
  accent = "neutral",
}: {
  label: string;
  value: string;
  accent?: "positive" | "negative" | "neutral";
}) {
  const color =
    accent === "positive"
      ? "text-emerald-700"
      : accent === "negative"
        ? "text-rose-600"
        : "text-slate-900";
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${color}`}>{value}</div>
    </div>
  );
}
