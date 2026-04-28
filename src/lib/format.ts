export const formatLargeNumber = (n: number, unit = "USD") => {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  const prefix = unit === "USD" ? "$" : "";
  if (abs >= 1e12) return `${sign}${prefix}${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}${prefix}${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}${prefix}${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}${prefix}${(abs / 1e3).toFixed(2)}K`;
  return `${sign}${prefix}${abs.toLocaleString()}`;
};

export const formatFullCurrency = (n: number, unit = "USD") => {
  if (unit !== "USD") return n.toLocaleString();
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
};

export const formatPercent = (n: number) => {
  const sign = n > 0 ? "+" : "";
  return `${sign}${(n * 100).toFixed(1)}%`;
};
