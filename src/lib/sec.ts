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

const collectConcepts = (facts: CompanyFacts, candidates: string[]) => {
  const usGaap = facts.facts?.["us-gaap"];
  if (!usGaap) return [];
  return candidates
    .map((name) => ({ name, concept: usGaap[name] }))
    .filter((x): x is { name: string; concept: FactConcept } => Boolean(x.concept?.units));
};

const pickUnit = (concept: FactConcept) => {
  for (const u of ["USD", "USD/shares", "shares"]) {
    if (concept.units[u]) return { unit: u, entries: concept.units[u] };
  }
  const [first] = Object.keys(concept.units);
  return first ? { unit: first, entries: concept.units[first] } : null;
};

const daysBetween = (a: string, b: string) =>
  (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000;

const isMoreRecent = (a: MetricRow, b: MetricRow) => {
  if (a.end !== b.end) return a.end > b.end;
  return a.filed > b.filed;
};

export const buildMetricRows = (
  facts: CompanyFacts,
  metric: MetricKey
): { rows: MetricRow[]; conceptName: string | null; label: string | null } => {
  const concepts = collectConcepts(facts, METRIC_CONCEPTS[metric]);
  if (!concepts.length) return { rows: [], conceptName: null, label: null };

  const isIncome = metric === "Revenues";
  const byYear = new Map<number, MetricRow>();

  for (const { concept } of concepts) {
    const unit = pickUnit(concept);
    if (!unit) continue;

    for (const e of unit.entries) {
      if (e.form !== "10-K" && e.form !== "10-K/A") continue;
      if (isIncome) {
        if (!e.start) continue;
        const span = daysBetween(e.start, e.end);
        if (span < 340 || span > 380) continue;
      }

      const year = Number(e.end.slice(0, 4));
      const row: MetricRow = {
        fy: year,
        fp: e.fp,
        end: e.end,
        filed: e.filed,
        form: e.form,
        value: e.val,
        unit: unit.unit,
      };

      const existing = byYear.get(year);
      if (!existing || isMoreRecent(row, existing)) {
        byYear.set(year, row);
      }
    }
  }

  const rows = Array.from(byYear.values()).sort((a, b) => a.fy - b.fy);
  return {
    rows,
    conceptName: concepts[0].name,
    label: concepts[0].concept.label ?? null,
  };
};
