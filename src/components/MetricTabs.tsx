"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setActiveMetric, setYearRange } from "@/store/slices/factsSlice";
import type { MetricKey } from "@/types/sec";

const METRICS: { key: MetricKey; label: string }[] = [
  { key: "Revenues", label: "Revenue" },
  { key: "Assets", label: "Total Assets" },
  { key: "Liabilities", label: "Total Liabilities" },
];

export default function MetricTabs() {
  const dispatch = useAppDispatch();
  const active = useAppSelector((s) => s.facts.activeMetric);
  const data = useAppSelector((s) => s.facts.data);

  const onPick = (m: MetricKey) => {
    dispatch(setActiveMetric(m));
    const rows = data?.metrics[m]?.rows ?? [];
    if (rows.length) {
      dispatch(setYearRange([rows[0].fy, rows[rows.length - 1].fy]));
    } else {
      dispatch(setYearRange(null));
    }
  };

  return (
    <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
      {METRICS.map((m) => {
        const isActive = active === m.key;
        return (
          <button
            key={m.key}
            onClick={() => onPick(m.key)}
            className={`rounded-md px-3 sm:px-4 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
