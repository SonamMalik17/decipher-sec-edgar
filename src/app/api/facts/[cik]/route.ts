import { NextResponse } from "next/server";
import { buildMetricRows, fetchCompanyFacts, padCik, SecError } from "@/lib/sec";
import type { MetricKey } from "@/types/sec";

const METRICS: MetricKey[] = ["Revenues", "Assets", "Liabilities"];

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ cik: string }> }
) {
  const { cik } = await ctx.params;
  if (!cik) {
    return NextResponse.json({ error: "Missing CIK" }, { status: 400 });
  }

  try {
    const padded = padCik(cik);
    const facts = await fetchCompanyFacts(padded);

    const metrics = {} as Record<
      MetricKey,
      { rows: ReturnType<typeof buildMetricRows>["rows"]; conceptName: string | null; label: string | null }
    >;

    for (const m of METRICS) {
      metrics[m] = buildMetricRows(facts, m);
    }

    return NextResponse.json(
      {
        cik: padded,
        entityName: facts.entityName,
        metrics,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600",
        },
      }
    );
  } catch (err) {
    if (err instanceof SecError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "Failed to load facts";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
