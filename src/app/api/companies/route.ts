import { NextResponse } from "next/server";
import { fetchCompanyTickers, padCik } from "@/lib/sec";

export const revalidate = 86400;

export async function GET() {
  try {
    const tickers = await fetchCompanyTickers();
    const enriched = tickers.map((t) => ({
      cik: t.cik,
      cikPadded: padCik(t.cik),
      ticker: t.ticker,
      title: t.title,
    }));
    return NextResponse.json(enriched, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load companies";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
