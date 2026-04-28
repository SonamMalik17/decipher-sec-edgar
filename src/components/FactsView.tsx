"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/store/hooks";
import MetricChart from "./MetricChart";
import MetricTable from "./MetricTable";
import MetricTabs from "./MetricTabs";
import YearFilter from "./YearFilter";
import StatTiles from "./StatTiles";
import SummaryCard from "./SummaryCard";
import ExportButton from "./ExportButton";

export default function FactsView() {
  const { selected, data, status, error, activeMetric, yearRange } =
    useAppSelector((s) => s.facts);

  const filteredRows = useMemo(() => {
    if (!data) return [];
    const all = data.metrics[activeMetric]?.rows ?? [];
    return yearRange
      ? all.filter((r) => r.fy >= yearRange[0] && r.fy <= yearRange[1])
      : all;
  }, [data, activeMetric, yearRange]);

  if (!selected) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-slate-800">
          Pick a company to begin
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          We pull annual revenue, total assets, and total liabilities straight from SEC EDGAR XBRL filings.
        </p>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className="space-y-4">
        <div className="h-7 w-64 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <h3 className="text-sm font-semibold text-rose-800">
          Couldn&apos;t fetch SEC filings
        </h3>
        <p className="mt-1 text-sm text-rose-700">{error}</p>
        <p className="mt-3 text-xs text-rose-600/80">
          Some smaller registrants have no XBRL company facts. Try a different ticker.
        </p>
      </div>
    );
  }

  if (!data) return null;

  const bucket = data.metrics[activeMetric];
  const allRowsCount = bucket?.rows.length ?? 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-700">
            {selected.ticker} · CIK {selected.cikPadded}
          </p>
          <h2 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
            {data.entityName}
          </h2>
        </div>
        <a
          href={`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${selected.cikPadded}&type=10-K`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-emerald-700 hover:text-emerald-900"
        >
          View on SEC EDGAR ↗
        </a>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <MetricTabs />
        <div className="flex items-center gap-2">
          <ExportButton />
        </div>
      </div>

      {allRowsCount === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h3 className="text-sm font-semibold text-amber-800">
            No {activeMetric.toLowerCase()} reported
          </h3>
          <p className="mt-1 text-sm text-amber-700">
            This company doesn&apos;t publish a matching us-gaap concept. Try a different metric.
          </p>
        </div>
      ) : (
        <>
          <StatTiles />

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold text-slate-800">
                {bucket.label || activeMetric} · annual
              </h3>
              <YearFilter />
            </div>
            <MetricChart rows={filteredRows} label={activeMetric} />
          </div>

          <SummaryCard />

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-800">
              Filings
            </h3>
            <MetricTable rows={filteredRows} />
          </div>
        </>
      )}
    </div>
  );
}
