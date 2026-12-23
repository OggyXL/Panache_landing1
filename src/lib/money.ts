/** Indian rupee formatting (lakh/crore digit grouping). */
export function formatINR(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return String(value);
  // Avoid "-₹0" for values that round to zero.
  const safe = Math.abs(value) < 0.5 * 10 ** -decimals ? 0 : value;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

/** Short words for big amounts: 1,25,00,000 -> "1.25 crore". */
export function inWords(value: number): string | null {
  const abs = Math.abs(value);
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
  if (abs >= 1e7) return `${fmt(value / 1e7)} crore`;
  if (abs >= 1e5) return `${fmt(value / 1e5)} lakh`;
  return null;
}

/** Percentage with up to two decimals, e.g. "8.5%". */
export function formatPercent(value: number, decimals = 2): string {
  return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: decimals }).format(value)}%`;
}
