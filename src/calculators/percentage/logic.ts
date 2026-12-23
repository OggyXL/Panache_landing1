import { formatNumber, round } from "@/lib/format";

/** Pure percentage functions. No UI, no I/O: unit-tested in logic.test.ts. */

export type PercentageMode = "percent-of" | "what-percent" | "change";

export interface PercentageOutcome {
  value: number;
  steps: string[];
}

const f = (n: number) => formatNumber(n, 6);

/** What is `percent`% of `total`? */
export function percentOf(percent: number, total: number): PercentageOutcome {
  const value = round((percent / 100) * total, 10);
  return {
    value,
    steps: [
      `Convert the percentage to a decimal: ${f(percent)} ÷ 100 = ${f(percent / 100)}`,
      `Multiply by the total: ${f(percent / 100)} × ${f(total)} = ${f(value)}`,
    ],
  };
}

/** `part` is what percent of `whole`? */
export function whatPercent(part: number, whole: number): PercentageOutcome {
  if (whole === 0) throw new RangeError("The whole cannot be zero");
  const value = round((part / whole) * 100, 10);
  return {
    value,
    steps: [
      `Divide the part by the whole: ${f(part)} ÷ ${f(whole)} = ${f(part / whole)}`,
      `Multiply by 100: ${f(part / whole)} × 100 = ${f(value)}%`,
    ],
  };
}

/** Percentage change from `from` to `to`. Negative means a decrease. */
export function percentChange(from: number, to: number): PercentageOutcome {
  if (from === 0) throw new RangeError("The original value cannot be zero");
  const diff = to - from;
  const value = round((diff / Math.abs(from)) * 100, 10);
  return {
    value,
    steps: [
      `Find the difference: ${f(to)} − ${f(from)} = ${f(diff)}`,
      `Divide by the original value: ${f(diff)} ÷ |${f(from)}| = ${f(diff / Math.abs(from))}`,
      `Multiply by 100: ${f(value)}% (${value >= 0 ? "increase" : "decrease"})`,
    ],
  };
}
