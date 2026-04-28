export type Company = {
  cik: number;
  cikPadded: string;
  ticker: string;
  title: string;
};

export type FactUnitEntry = {
  end: string;
  val: number;
  accn: string;
  fy: number;
  fp: string;
  form: string;
  filed: string;
  start?: string;
  frame?: string;
};

export type FactConcept = {
  label?: string;
  description?: string;
  units: Record<string, FactUnitEntry[]>;
};

export type CompanyFacts = {
  cik: number;
  entityName: string;
  facts: {
    [taxonomy: string]: {
      [concept: string]: FactConcept;
    };
  };
};

export type MetricKey = "Revenues" | "Assets" | "Liabilities";

export type MetricRow = {
  fy: number;
  fp: string;
  end: string;
  filed: string;
  form: string;
  value: number;
  unit: string;
};
