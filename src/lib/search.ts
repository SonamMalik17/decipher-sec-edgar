import type { Company } from "@/types/sec";

export const matchScore = (q: string, c: Company): number => {
  const ticker = c.ticker.toUpperCase();
  const title = c.title.toUpperCase();

  if (/^\d+$/.test(q)) {
    const padded = q.padStart(10, "0");
    if (c.cikPadded === padded) return 0;
    if (c.cikPadded.endsWith(padded)) return 1;
    if (String(c.cik).startsWith(q)) return 2;
    return 5;
  }

  if (ticker === q) return 0;
  if (ticker.startsWith(q)) return 1;
  if (title.startsWith(q)) return 2;
  if (ticker.includes(q)) return 3;
  if (title.includes(q)) return 4;
  return 5;
};

export const rankCompanies = (
  rawQuery: string,
  list: Company[],
  limit: number
): Company[] => {
  const q = rawQuery.trim().toUpperCase();
  if (!q || list.length === 0) return [];
  return list
    .map((c) => ({ c, s: matchScore(q, c) }))
    .filter((x) => x.s < 5)
    .sort((a, b) => a.s - b.s || a.c.title.length - b.c.title.length)
    .slice(0, limit)
    .map((x) => x.c);
};
