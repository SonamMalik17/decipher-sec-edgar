import type { CompanyFacts, FactConcept, MetricKey, MetricRow } from "@/types/sec";

const USER_AGENT =
  process.env.SEC_USER_AGENT ||
  "Decipher Financial Explorer (contact@example.com)";

const SEC_HEADERS: HeadersInit = {
  "User-Agent": USER_AGENT,
  Accept: "application/json",
};

export const padCik = (cik: number | string) =>
  String(cik).replace(/\D/g, "").padStart(10, "0");

export async function fetchCompanyTickers(): Promise<
  { cik: number; ticker: string; title: string }[]
> {
  const res = await fetch("https://www.sec.gov/files/company_tickers.json", {
    headers: SEC_HEADERS,
    next: { revalidate: 60 * 60 * 24 },
  });

  if (!res.ok) {
    throw new Error(`SEC tickers request failed: ${res.status}`);
  }

  const data = (await res.json()) as Record<
    string,
    { cik_str: number; ticker: string; title: string }
  >;

  return Object.values(data).map((row) => ({
    cik: row.cik_str,
    ticker: row.ticker,
    title: row.title,
  }));
}

export async function fetchCompanyFacts(cik: string): Promise<CompanyFacts> {
  const padded = padCik(cik);
  const url = `https://data.sec.gov/api/xbrl/companyfacts/CIK${padded}.json`;

  const res = await fetch(url, {
    headers: SEC_HEADERS,
    next: { revalidate: 60 * 60 },
  });

  if (res.status === 404) {
    throw new SecError("No filings found for that company.", 404);
  }

  if (!res.ok) {
    throw new SecError(`SEC facts request failed (${res.status})`, res.status);
  }

  return (await res.json()) as CompanyFacts;
}

export class SecError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

const METRIC_CONCEPTS: Record<MetricKey, string[]> = {
  Revenues: [
    "Revenues",
    "RevenueFromContractWithCustomerExcludingAssessedTax",
    "RevenueFromContractWithCustomerIncludingAssessedTax",
    "SalesRevenueNet",
    "SalesRevenueGoodsNet",
  ],
  Assets: ["Assets"],
  Liabilities: ["Liabilities"],
};

const pickConcept = (
  facts: CompanyFacts,
  candidates: string[]
): { concept: FactConcept; name: string } | null => {
  const usGaap = facts.facts?.["us-gaap"];
  if (!usGaap) return null;
  for (const name of candidates) {
    const concept = usGaap[name];
    if (concept && concept.units) {
      return { concept, name };
    }
  }
  return null;
};

const pickUnit = (concept: FactConcept): { unit: string; entries: FactConcept["units"][string] } | null => {
  const preferred = ["USD", "USD/shares", "shares"];
  for (const u of preferred) {
    if (concept.units[u]) return { unit: u, entries: concept.units[u] };
  }
  const first = Object.keys(concept.units)[0];
  if (!first) return null;
  return { unit: first, entries: concept.units[first] };
};

export const buildMetricRows = (
  facts: CompanyFacts,
  metric: MetricKey
): { rows: MetricRow[]; conceptName: string | null; label: string | null } => {
  const picked = pickConcept(facts, METRIC_CONCEPTS[metric]);
  if (!picked) return { rows: [], conceptName: null, label: null };

  const unit = pickUnit(picked.concept);
  if (!unit) return { rows: [], conceptName: picked.name, label: picked.concept.label ?? null };

  const annual = unit.entries.filter((e) => e.form === "10-K" && e.fp === "FY");
  const source = annual.length ? annual : unit.entries;

  const byYear = new Map<number, MetricRow>();
  for (const e of source) {
    const existing = byYear.get(e.fy);
    const candidate: MetricRow = {
      fy: e.fy,
      fp: e.fp,
      end: e.end,
      filed: e.filed,
      form: e.form,
      value: e.val,
      unit: unit.unit,
    };
    if (!existing || new Date(e.filed) > new Date(existing.filed)) {
      byYear.set(e.fy, candidate);
    }
  }

  const rows = Array.from(byYear.values()).sort((a, b) => a.fy - b.fy);
  return { rows, conceptName: picked.name, label: picked.concept.label ?? null };
};
