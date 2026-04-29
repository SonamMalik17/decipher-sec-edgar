import { test } from "node:test";
import assert from "node:assert/strict";
import { rankCompanies } from "../search.ts";
import type { Company } from "../../types/sec.ts";

const apple: Company = { cik: 320193, cikPadded: "0000320193", ticker: "AAPL", title: "Apple Inc." };
const microsoft: Company = { cik: 789019, cikPadded: "0000789019", ticker: "MSFT", title: "MICROSOFT CORP" };
const tesla: Company = { cik: 1318605, cikPadded: "0001318605", ticker: "TSLA", title: "Tesla, Inc." };
const list = [apple, microsoft, tesla];

test("ranks an exact ticker match first", () => {
  const out = rankCompanies("AAPL", list, 5);
  assert.equal(out[0].ticker, "AAPL");
});

test("matches by name prefix", () => {
  const out = rankCompanies("Apple", list, 5);
  assert.equal(out[0].cikPadded, "0000320193");
});

test("matches by raw CIK number", () => {
  const out = rankCompanies("320193", list, 5);
  assert.equal(out[0].ticker, "AAPL");
});

test("matches by zero-padded CIK", () => {
  const out = rankCompanies("0000789019", list, 5);
  assert.equal(out[0].ticker, "MSFT");
});

test("matches by short CIK suffix", () => {
  const out = rankCompanies("1318605", list, 5);
  assert.equal(out[0].ticker, "TSLA");
});

test("returns empty list for empty query", () => {
  assert.deepEqual(rankCompanies("", list, 5), []);
});

test("returns empty list when nothing matches", () => {
  assert.deepEqual(rankCompanies("ZZZZZ", list, 5), []);
});

test("respects the result limit", () => {
  const out = rankCompanies("c", list, 1);
  assert.equal(out.length, 1);
});
