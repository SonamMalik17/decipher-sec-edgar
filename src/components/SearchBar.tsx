"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadCompanies } from "@/store/slices/companiesSlice";
import { loadFacts, selectCompany } from "@/store/slices/factsSlice";
import { rankCompanies } from "@/lib/search";
import type { Company } from "@/types/sec";

const MAX_RESULTS = 8;

export default function SearchBar() {
  const dispatch = useAppDispatch();
  const { list, status, error } = useAppSelector((s) => s.companies);
  const selected = useAppSelector((s) => s.facts.selected);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (status === "idle") {
      dispatch(loadCompanies());
    }
  }, [status, dispatch]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo(
    () => rankCompanies(query, list, MAX_RESULTS),
    [query, list]
  );

  const pick = (c: Company) => {
    setQuery(`${c.ticker} — ${c.title}`);
    setOpen(false);
    dispatch(selectCompany(c));
    dispatch(loadFacts(c.cikPadded));
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(results[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const placeholder =
    status === "loading"
      ? "Loading SEC company list…"
      : "Search by ticker (AAPL), name (Apple Inc.), or CIK (320193)";

  return (
    <div className="w-full" ref={wrapRef}>
      <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
        Company
      </label>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHighlight(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder}
          disabled={status === "loading" && list.length === 0}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:bg-slate-100"
        />
        {selected && (
          <button
            onClick={() => {
              setQuery("");
              dispatch(selectCompany(null));
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            aria-label="Clear selection"
          >
            ×
          </button>
        )}

        {open && results.length > 0 && (
          <ul className="absolute left-0 right-0 z-20 mt-2 max-h-80 overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg">
            {results.map((c, i) => (
              <li
                key={c.cikPadded}
                onMouseDown={() => pick(c)}
                onMouseEnter={() => setHighlight(i)}
                className={`flex items-center justify-between gap-3 px-4 py-2.5 cursor-pointer ${
                  i === highlight ? "bg-emerald-50" : "hover:bg-slate-50"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{c.title}</div>
                  <div className="text-xs text-slate-500">CIK {c.cikPadded}</div>
                </div>
                <span className="rounded bg-slate-100 px-2 py-1 text-xs font-mono font-semibold text-slate-700">
                  {c.ticker}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p className="mt-2 text-sm text-rose-600">
          Couldn&apos;t load company list: {error}
        </p>
      )}
    </div>
  );
}
