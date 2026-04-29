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

const collectConcepts = (
  facts: CompanyFacts,
  candidates: string[]
): { concept: FactConcept; name: string }[] => {
  const usGaap = facts.facts?.["us-gaap"];
  if (!usGaap) return [];
  const found: { concept: FactConcept; name: string }[] = [];
  for (const name of candidates) {
    const concept = usGaap[name];
    if (concept && concept.units) {
      found.push({ concept, name });
    }
  }
  return found;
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

const daysBetween = (a: string, b: string) => {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return ms / (1000 * 60 * 60 * 24);
};

const yearOf = (iso: string) => Number(iso.slice(0, 4));

const INCOME_STATEMENT_METRICS = new Set<MetricKey>(["Revenues"]);

export const buildMetricRows = (
  facts: CompanyFacts,
  metric: MetricKey
): { rows: MetricRow[]; conceptName: string | null; label: string | null } => {
  const concepts = collectConcepts(facts, METRIC_CONCEPTS[metric]);
  if (!concepts.length) return { rows: [], conceptName: null, label: null };

  const isIncome = INCOME_STATEMENT_METRICS.has(metric);
  const byYear = new Map<number, MetricRow & { conceptName: string }>();
  let primaryName: string | null = null;
  let primaryLabel: string | null = null;

  for (const { concept, name } of concepts) {
    const unit = pickUnit(concept);
    if (!unit) continue;
    if (!primaryName) {
      primaryName = name;
      primaryLabel = concept.label ?? null;
    }

    for (const e of unit.entries) {
      if (e.form !== "10-K" && e.form !== "10-K/A") continue;

      if (isIncome) {
        if (!e.start) continue;
        const span = daysBetween(e.start, e.end);
        if (span < 340 || span > 380) continue;
      }

      const year = yearOf(e.end);
      const existing = byYear.get(year);
      const candidate: MetricRow & { conceptName: string } = {
        fy: year,
        fp: e.fp,
        end: e.end,
        filed: e.filed,
        form: e.form,
        value: e.val,
        unit: unit.unit,
        conceptName: name,
      };

      if (!existing) {
        byYear.set(year, candidate);
        continue;
      }

      const existingEnd = new Date(existing.end).getTime();
      const candidateEnd = new Date(e.end).getTime();
      if (candidateEnd > existingEnd) {
        byYear.set(year, candidate);
        continue;
      }
      if (candidateEnd === existingEnd) {
        if (new Date(e.filed) > new Date(existing.filed)) {
          byYear.set(year, candidate);
        }
      }
    }
  }

  const rows = Array.from(byYear.values())
    .map(({ conceptName: _c, ...row }) => row)
    .sort((a, b) => a.fy - b.fy);

  return { rows, conceptName: primaryName, label: primaryLabel };
};
