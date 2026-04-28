"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setYearRange } from "@/store/slices/factsSlice";

export default function YearFilter() {
  const dispatch = useAppDispatch();
  const { data, activeMetric, yearRange } = useAppSelector((s) => s.facts);
  const rows = data?.metrics[activeMetric]?.rows ?? [];

  if (rows.length < 2) return null;

  const min = rows[0].fy;
  const max = rows[rows.length - 1].fy;
  const [from, to] = yearRange ?? [min, max];

  const update = (next: [number, number]) => {
    const lo = Math.min(next[0], next[1]);
    const hi = Math.max(next[0], next[1]);
    dispatch(setYearRange([lo, hi]));
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
        Fiscal year range
      </span>
      <div className="flex items-center gap-2">
        <select
          value={from}
          onChange={(e) => update([Number(e.target.value), to])}
          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
        >
          {rows.map((r) => (
            <option key={r.fy} value={r.fy}>
              {r.fy}
            </option>
          ))}
        </select>
        <span className="text-slate-400">→</span>
        <select
          value={to}
          onChange={(e) => update([from, Number(e.target.value)])}
          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
        >
          {rows.map((r) => (
            <option key={r.fy} value={r.fy}>
              {r.fy}
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={() => update([min, max])}
        className="text-xs font-medium text-emerald-700 hover:text-emerald-900 underline-offset-2 hover:underline"
      >
        Reset
      </button>
    </div>
  );
}
