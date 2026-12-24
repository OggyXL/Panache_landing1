/**
 * Pure maths for percentage, ratio and proportion calculators.
 * Results are rounded to 10 decimal places to hide binary floating-point
 * noise (e.g. 110.00000000000001); exact fractions use BigInt.
 */
import { round } from "@/lib/format";
import {
  absBig,
  type Dec,
  gcdBig,
  makeFraction,
  parseDecimal,
  pow10,
  type Fraction,
  ZERO,
} from "../basic-math/logic";

const clean = (x: number) => round(x, 10);

function nonZero(value: number, message: string) {
  if (value === 0) throw new Error(message);
}

// ---------- Increase and decrease ----------

/** New value after a percentage change (negative pct = decrease). */
export const applyPercent = (original: number, pct: number) =>
  clean(original * (1 + pct / 100));

/** Percentage change from `from` to `to`; positive is an increase. */
export function percentChange(from: number, to: number): number {
  nonZero(from, "The original value cannot be zero");
  return clean(((to - from) / Math.abs(from)) * 100);
}

/** The value before a change of `pct` percent produced `final`. */
export function originalBefore(final: number, pct: number): number {
  if (pct <= -100)
    throw new Error("A decrease of 100% or more cannot be reversed");
  return clean(final / (1 + pct / 100));
}

/** Net effect of several percentage changes applied one after another. */
export function successiveChanges(pcts: number[]) {
  if (pcts.length === 0) throw new Error("Enter at least one percentage");
  if (pcts.length > 50) throw new Error("Enter at most 50 percentages");
  let multiplier = 1;
  for (const p of pcts) multiplier *= 1 + p / 100;
  return {
    multiplier: clean(multiplier),
    net: clean((multiplier - 1) * 100),
    simpleSum: clean(pcts.reduce((a, b) => a + b, 0)),
  };
}

/** Parse "+10, -5, 20%" into numbers. */
export function parsePercentList(text: string): number[] {
  const tokens = text
    .split(/[\s,;]+/)
    .map((t) => t.replace(/%$/, ""))
    .filter(Boolean);
  const bad = tokens.filter(
    (t) => !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t.replace(/^−/, "-")),
  );
  if (bad.length)
    throw new Error(`Not a percentage: ${bad.slice(0, 3).join(", ")}`);
  return tokens.map((t) => Number(t.replace(/^−/, "-")));
}

// ---------- Percentage difference ----------

/** |a − b| ÷ ((a + b) ÷ 2) × 100, symmetric in a and b. */
export function percentDifference(a: number, b: number) {
  const mean = (a + b) / 2;
  if (mean === 0)
    throw new Error(
      "The average of the two values is zero, so the difference is undefined",
    );
  return {
    difference: clean(Math.abs(a - b)),
    mean: clean(mean),
    percent: clean((Math.abs(a - b) / Math.abs(mean)) * 100),
  };
}

// ---------- Ratios ----------

export const MAX_PARTS = 10;

/** Parse "2:3", "2 : 3 : 5", "1.5 to 2" into exact positive parts. */
export function parseRatio(text: string): Dec[] {
  const tokens = text
    .trim()
    .split(/\s*(?::|∶|\bto\b)\s*/i)
    .filter((t) => t !== "");
  if (tokens.length < 2)
    throw new Error("Enter at least two parts separated by colons, e.g. 2:3");
  if (tokens.length > MAX_PARTS)
    throw new Error(`Enter at most ${MAX_PARTS} parts`);
  return tokens.map((t) => {
    const d = parseDecimal(t);
    if (!d) throw new Error(`"${t}" is not a number`);
    if (d.m <= ZERO)
      throw new Error("Every part of a ratio must be greater than zero");
    if (d.s > 12) throw new Error("Use at most 12 decimal places per part");
    return d;
  });
}

/** Simplest whole-number form: 1.5 : 2 → 3 : 4, 12 : 18 → 2 : 3. */
export function simplifyRatio(parts: Dec[]) {
  const scale = Math.max(...parts.map((p) => p.s));
  const ints = parts.map((p) => p.m * pow10(scale - p.s));
  const g = ints.reduce((acc, x) => gcdBig(acc, x), ZERO);
  return { scale, scaled: ints, gcd: g, simplified: ints.map((x) => x / g) };
}

export const toNumber = (d: Dec) => Number(d.m) / 10 ** d.s;

/** Split `amount` in the ratio of `parts`. */
export function shareInRatio(amount: number, parts: number[]) {
  const total = parts.reduce((a, b) => a + b, 0);
  return {
    total,
    shares: parts.map((p) => clean((amount * p) / total)),
  };
}

/** Scale every part so that part `index` equals `value`. */
export function scaleToPart(parts: number[], index: number, value: number) {
  if (index < 0 || index >= parts.length)
    throw new Error(`Choose a part from 1 to ${parts.length}`);
  const factor = value / parts[index];
  return { factor: clean(factor), scaled: parts.map((p) => clean(p * factor)) };
}

// ---------- Proportion ----------

export type ProportionTerm = "a" | "b" | "c" | "d";

/**
 * Solve a / b = c / d for the one missing term.
 * Cross-multiplying gives a × d = b × c.
 */
export function solveProportion(
  terms: Partial<Record<ProportionTerm, number>>,
): { missing: ProportionTerm; value: number } {
  const keys: ProportionTerm[] = ["a", "b", "c", "d"];
  const missing = keys.filter((k) => terms[k] === undefined);
  if (missing.length !== 1)
    throw new Error(
      "Fill in exactly three of the four values and leave one empty",
    );
  const { a, b, c, d } = terms as Record<ProportionTerm, number>;
  const m = missing[0];
  if (b === 0 || d === 0)
    throw new Error("A denominator (b or d) cannot be zero");
  const solve = (num: number, den: number) => {
    if (den === 0)
      throw new Error("No solution: it would need a division by zero");
    return clean(num / den);
  };
  const value =
    m === "a"
      ? solve(b * c, d)
      : m === "b"
        ? solve(a * d, c)
        : m === "c"
          ? solve(a * d, b)
          : solve(b * c, a);
  if ((m === "b" || m === "d") && value === 0)
    throw new Error("No solution: the missing denominator would be zero");
  return { missing: m, value };
}

// ---------- Conversions ----------

/** Fraction × 100, still exact. */
export const fractionToPercent = (f: Fraction): Fraction =>
  makeFraction(f.n * BigInt(100), f.d);

/** Percentage (exact decimal) as a simplified fraction: 12.5% → 1/8. */
export const percentToFraction = (p: Dec): Fraction =>
  makeFraction(p.m, pow10(p.s) * BigInt(100));

export const isProper = (f: Fraction) => absBig(f.n) < f.d;

// ---------- Discounts ----------

export function discountPercent(original: number, sale: number) {
  if (original <= 0)
    throw new Error("The original price must be greater than zero");
  if (sale < 0) throw new Error("The sale price cannot be negative");
  return {
    saving: clean(original - sale),
    percent: clean(((original - sale) / original) * 100),
  };
}

export function salePrice(original: number, pct: number) {
  return {
    saving: clean((original * pct) / 100),
    sale: clean(original * (1 - pct / 100)),
  };
}

export function originalPrice(sale: number, pct: number) {
  if (pct >= 100) throw new Error("The discount must be less than 100%");
  const original = clean(sale / (1 - pct / 100));
  return { original, saving: clean(original - sale) };
}
