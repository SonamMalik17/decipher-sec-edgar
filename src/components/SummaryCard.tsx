"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/store/hooks";
import { summarize } from "@/lib/summary";

export default function SummaryCard() {
  const { data, activeMetric, yearRange } = useAppSelector((s) => s.facts);

  const text = useMemo(() => {
    if (!data) return null;
    const all = data.metrics[activeMetric]?.rows ?? [];
    const filtered = yearRange
      ? all.filter((r) => r.fy >= yearRange[0] && r.fy <= yearRange[1])
      : all;
    return summarize(data.entityName, activeMetric, filtered);
  }, [data, activeMetric, yearRange]);

  if (!text) return null;

  return (
    <div className="rounded-lg border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
      <div className="mb-2 flex items-center gap-2">
        <span className="inline-flex h-6 items-center rounded-full bg-emerald-100 px-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Summary
        </span>
        <span className="text-xs text-slate-500">Auto-generated from selected range</span>
      </div>
      <p className="text-sm leading-relaxed text-slate-700">{text}</p>
    </div>
  );
}
