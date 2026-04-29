import SearchBar from "@/components/SearchBar";
import FactsView from "@/components/FactsView";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white font-bold">
              D
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900">Decipher</div>
              <div className="text-xs text-slate-500">SEC EDGAR Explorer</div>
            </div>
          </div>
          <a
            href="https://www.sec.gov/edgar/sec-api-documentation"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-xs text-slate-500 hover:text-slate-700 sm:block"
          >
            Powered by SEC EDGAR XBRL ↗
          </a>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
            Look up any U.S. public company&apos;s financials
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
            Search by ticker, name, or CIK to pull annual revenue, total assets, and total
            liabilities straight from SEC EDGAR XBRL filings. Compare across years and export
            to CSV.
          </p>
          <div className="mt-5 max-w-2xl">
            <SearchBar />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <FactsView />
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-slate-500 sm:px-6">
          Data sourced from{" "}
          <a
            href="https://www.sec.gov/edgar/sec-api-documentation"
            className="text-emerald-700 hover:text-emerald-900"
            target="_blank"
            rel="noopener noreferrer"
          >
            data.sec.gov
          </a>
          . Not investment advice.
        </div>
      </footer>
    </main>
  );
}
