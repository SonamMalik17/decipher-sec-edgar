import type { MetricRow } from "@/types/sec";

const escape = (val: string | number) => {
  const s = String(val);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

export const rowsToCsv = (
  ticker: string,
  metric: string,
  rows: MetricRow[]
): string => {
  const header = ["Ticker", "Metric", "FiscalYear", "PeriodEnd", "Filed", "Form", "Unit", "Value"];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [ticker, metric, r.fy, r.end, r.filed, r.form, r.unit, r.value]
        .map(escape)
        .join(",")
    );
  }
  return lines.join("\n");
};

export const downloadCsv = (filename: string, csv: string) => {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
