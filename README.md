# Decipher · SEC EDGAR Financial Data Explorer

A small, responsive financial web app that pulls real company filings from the
free SEC EDGAR XBRL API, lets you search any U.S. public company by name or
ticker, and visualises annual revenue, total assets, and total liabilities with
a chart + filings table.

## Tech choices

- **Next.js 16 (App Router) + TypeScript** — single project for the UI and the
  thin API proxy that calls SEC EDGAR (lets us send the required `User-Agent`
  header server-side and avoid browser CORS issues).
- **Tailwind CSS v4** — utility-first styling, mobile-first responsive layout.
- **Redux Toolkit + React Redux** — `companies` slice (full ticker list cached
  for 24h) and `facts` slice (selected company, fetched filings, active metric,
  year range).
- **Recharts** — bar chart for the active metric across fiscal years.
- **Node test runner** — unit tests for the formatter utilities, no extra deps.

## Features

- Search by ticker (`AAPL`), company name (`Apple Inc.`), or CIK number
  (`320193` or zero-padded `0000320193`) with keyboard navigation, sourced
  from `https://www.sec.gov/files/company_tickers.json`.
- Toggle between **Revenue / Total Assets / Total Liabilities**, picking the
  best matching us-gaap concept (e.g. `Revenues` falls back to
  `RevenueFromContractWithCustomerExcludingAssessedTax`).
- **Multi-year comparison** — filter the visualised range with two year
  selectors; the chart, table, stat tiles and summary all react to it.
- **Stat tiles** — latest value, year-over-year change, peak, and the number of
  reporting periods in range.
- **Auto-generated summary** — short narrative ("FY 2024 revenue of $X, CAGR of
  Y% from 2018, peak of Z in 20xx") computed deterministically from the
  filtered rows, so it works without any LLM key but is structured so an LLM
  call can be dropped into [src/lib/summary.ts](src/lib/summary.ts) later.
- **CSV export** of the currently filtered range.
- Graceful **loading**, **error** (e.g. 404 for tickers without XBRL facts)
  and **empty** states.
- Fully responsive — works on mobile, tablet, and desktop.

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

### Environment variables

The SEC requires a descriptive `User-Agent` on every request. Set one before
deploying:

```
SEC_USER_AGENT="Your Name your-email@example.com"
```

If unset, the app falls back to a generic identifier — fine for local dev,
worth setting before hitting production traffic.

## Scripts

| Script          | Purpose                                    |
| --------------- | ------------------------------------------ |
| `npm run dev`   | Start the Next.js dev server.              |
| `npm run build` | Production build + type check.             |
| `npm run start` | Run the production build.                  |
| `npm run lint`  | ESLint via `eslint-config-next`.           |
| `npm run test`  | Node test runner over `src/lib/__tests__`. |

## Project layout

```
src/
  app/
    api/
      companies/route.ts        proxy: GET /api/companies (ticker list)
      facts/[cik]/route.ts      proxy: GET /api/facts/:cik (companyfacts XBRL)
    layout.tsx                  Redux Provider, Geist fonts
    page.tsx                    Hero + SearchBar + FactsView
  components/                   SearchBar, MetricTabs, MetricChart, MetricTable,
                                YearFilter, StatTiles, SummaryCard, ExportButton
  lib/
    sec.ts                      SEC fetchers + concept normalisation
    format.ts                   number / currency / percent helpers
    csv.ts                      CSV builder + browser download
    summary.ts                  deterministic financial summary
    __tests__/format.test.ts    unit tests
  store/
    index.ts, hooks.ts, Providers.tsx
    slices/companiesSlice.ts, slices/factsSlice.ts
  types/sec.ts                  shared SEC types
```

## Deployment

The app is a standard Next.js App Router project, so it deploys cleanly to:

- **Vercel** — `Framework preset: Next.js` (auto-detected via
  [vercel.json](vercel.json)). Add `SEC_USER_AGENT` in project
  Environment Variables.
- **Netlify** — [netlify.toml](netlify.toml) configures the official
  `@netlify/plugin-nextjs` runtime. Same env var.
- **Render** — choose "Web Service" → Node, build `npm run build`, start
  `npm run start`.

`.env.example` ships with the only env var the app reads.

## Known limitations

- The us-gaap concept selection is heuristic. A handful of registrants report
  revenue under non-standard tags we don't try (e.g. insurance carriers using
  premium-only concepts) — for those the metric simply shows "no data".
- Foreign private issuers reporting in IFRS-only taxonomies aren't covered;
  the proxy reads the `us-gaap` taxonomy.
- The summary is rule-based, not an LLM call. The hand-off point is
  `summarize()` in [src/lib/summary.ts](src/lib/summary.ts) — swap the body for
  a server action that calls Claude / OpenAI and you keep all the rest.
- Annual rows prefer 10-K / FY entries; for fiscal years that filed only an
  amended 10-K/A, we keep the latest-filed value.
- Company ticker JSON only includes registrants with EDGAR filings; very small
  or recently delisted companies may be missing.

## Data source

All financial data is sourced live from
[data.sec.gov](https://www.sec.gov/edgar/sec-api-documentation). Not investment
advice.
