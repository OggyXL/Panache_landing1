/**
 * Round to a fixed number of decimal places without binary floating point
 * artefacts (e.g. round(1.005, 2) === 1.01, not 1).
 */
export function round(value: number, decimals = 2): number {
  if (!Number.isFinite(value) || value === 0) return value;
  // Shift the decimal point via the exponent string rather than multiplying,
  // which avoids both 1.005 -> 1.00 errors and overflow on very large values.
  const shift = (n: number, by: number) => {
    const [mantissa, exponent] = n.toExponential().split("e");
    return Number(`${mantissa}e${Number(exponent) + by}`);
  };
  const rounded = Math.round(shift(Math.abs(value), decimals));
  return Math.sign(value) * shift(rounded, -decimals);
}

/** Locale-aware number formatting with trailing zeros trimmed. */
export function formatNumber(
  value: number,
  maxDecimals = 6,
  locale = "en-IN",
): string {
  if (!Number.isFinite(value)) return String(value);
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}
