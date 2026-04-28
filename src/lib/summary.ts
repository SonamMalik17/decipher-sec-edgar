import type { MetricKey, MetricRow } from "@/types/sec";
import { formatLargeNumber, formatPercent } from "./format";

const cagr = (start: number, end: number, years: number) => {
  if (start <= 0 || years <= 0) return null;
  return Math.pow(end / start, 1 / years) - 1;
};

export const summarize = (
  entityName: string,
  metric: MetricKey,
  rows: MetricRow[]
): string => {
  if (!rows.length) {
    return `No ${metric.toLowerCase()} data available for ${entityName}.`;
  }

  const sorted = [...rows].sort((a, b) => a.fy - b.fy);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const yearsSpan = last.fy - first.fy;

  const peak = sorted.reduce((acc, r) => (r.value > acc.value ? r : acc), sorted[0]);
  const trough = sorted.reduce((acc, r) => (r.value < acc.value ? r : acc), sorted[0]);

  let yoy: string | null = null;
  if (sorted.length >= 2) {
    const prev = sorted[sorted.length - 2];
    if (prev.value !== 0) {
      const change = (last.value - prev.value) / Math.abs(prev.value);
      yoy = `Year-over-year (${prev.fy}→${last.fy}) change of ${formatPercent(change)}.`;
    }
  }

  let growth: string | null = null;
  if (yearsSpan > 0) {
    const rate = cagr(first.value, last.value, yearsSpan);
    if (rate !== null) {
      growth = `Compound annual growth from ${first.fy} to ${last.fy}: ${formatPercent(rate)}.`;
    }
  }

  const lines = [
    `${entityName} reported ${metric.toLowerCase()} of ${formatLargeNumber(last.value, last.unit)} in fiscal year ${last.fy}.`,
    `Across ${sorted.length} reporting period${sorted.length === 1 ? "" : "s"} from ${first.fy} to ${last.fy}, the high was ${formatLargeNumber(peak.value, peak.unit)} (FY ${peak.fy}) and the low was ${formatLargeNumber(trough.value, trough.unit)} (FY ${trough.fy}).`,
  ];

  if (yoy) lines.push(yoy);
  if (growth) lines.push(growth);

  return lines.join(" ");
};
