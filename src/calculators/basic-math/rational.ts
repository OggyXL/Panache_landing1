/** Exact fractions (BigInt numerator over a positive BigInt denominator). */
import {
  absBig,
  asFraction,
  formatDec,
  groupIndian,
  normalize,
  ONE,
  parseDecimal,
  pow10,
  TEN,
  ZERO,
} from "./decimal";
import { gcdBig } from "./number-theory";

export interface Fraction {
  n: bigint;
  d: bigint;
}

export function makeFraction(n: bigint, d: bigint): Fraction {
  if (d === ZERO) throw new Error("The denominator cannot be zero");
  if (d < ZERO) {
    n = -n;
    d = -d;
  }
  const g = gcdBig(n, d);
  return g > ONE ? { n: n / g, d: d / g } : { n, d };
}

export const addF = (a: Fraction, b: Fraction) =>
  makeFraction(a.n * b.d + b.n * a.d, a.d * b.d);
export const subF = (a: Fraction, b: Fraction) =>
  makeFraction(a.n * b.d - b.n * a.d, a.d * b.d);
export const mulF = (a: Fraction, b: Fraction) =>
  makeFraction(a.n * b.n, a.d * b.d);
export function divF(a: Fraction, b: Fraction) {
  if (b.n === ZERO) throw new Error("Cannot divide by zero");
  return makeFraction(a.n * b.d, a.d * b.n);
}

function decimalFraction(text: string): Fraction | null {
  const d = parseDecimal(text);
  if (!d) return null;
  const [n, den] = asFraction(d);
  return makeFraction(n, den);
}

const MIXED = /^([+-])?\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/;
const SIMPLE = /^([^/]+)\/([^/]+)$/;

/**
 * Parse "3/4", "-3/4", "1 1/2" (mixed number), "-2 1/3", "5", "0.75" or
 * "1.5/2". Returns null when the text is not a number or fraction.
 * Throws when a denominator is zero.
 */
export function parseFraction(raw: string): Fraction | null {
  const text = raw.trim().replace(/[−–]/g, "-");
  if (!text) return null;
  const mixed = MIXED.exec(text);
  if (mixed) {
    const [, sign, whole, num, den] = mixed;
    const part = makeFraction(BigInt(num), BigInt(den));
    const value = addF({ n: BigInt(whole), d: ONE }, part);
    return sign === "-" ? { n: -value.n, d: value.d } : value;
  }
  const simple = SIMPLE.exec(text);
  if (simple) {
    const top = decimalFraction(simple[1]);
    const bottom = decimalFraction(simple[2]);
    if (!top || !bottom) return null;
    if (bottom.n === ZERO) throw new Error("The denominator cannot be zero");
    return divF(top, bottom);
  }
  return decimalFraction(text);
}

const minus = (negative: boolean) => (negative ? "−" : "");

/** "−7/4", or "3" for whole numbers. */
export function formatFraction(f: Fraction): string {
  const n = `${minus(f.n < ZERO)}${absBig(f.n)}`;
  return f.d === ONE ? n : `${n}/${f.d}`;
}

/** "−1 3/4"; whole numbers and proper fractions are shown as they are. */
export function formatMixed(f: Fraction): string {
  const whole = absBig(f.n) / f.d;
  const rest = absBig(f.n) % f.d;
  if (whole === ZERO || rest === ZERO) return formatFraction(f);
  return `${minus(f.n < ZERO)}${whole} ${rest}/${f.d}`;
}

/**
 * Decimal expansion. Terminating decimals are exact; recurring ones mark
 * the repeating block in brackets, e.g. 1/6 = 0.1(6). Long periods are cut
 * after `maxDigits` digits and flagged as approximate.
 */
export function expandFraction(
  f: Fraction,
  maxDigits = 60,
): { text: string; kind: "terminating" | "recurring" | "rounded" } {
  const whole = absBig(f.n) / f.d;
  let r = absBig(f.n) % f.d;
  const sign = f.n < ZERO ? "−" : "";
  const int = groupIndian(whole.toString());
  if (r === ZERO) return { text: `${sign}${int}`, kind: "terminating" };
  const digits: string[] = [];
  const seen = new Map<bigint, number>();
  while (r !== ZERO && digits.length < maxDigits) {
    if (seen.has(r)) {
      const start = seen.get(r)!;
      const frac = `${digits.slice(0, start).join("")}(${digits.slice(start).join("")})`;
      return { text: `${sign}${int}.${frac}`, kind: "recurring" };
    }
    seen.set(r, digits.length);
    r *= TEN;
    digits.push((r / f.d).toString());
    r %= f.d;
  }
  if (r === ZERO)
    return { text: `${sign}${int}.${digits.join("")}`, kind: "terminating" };
  return { text: `${sign}${int}.${digits.join("")}…`, kind: "rounded" };
}

/** Value rounded half-up to at most `places` decimals, as a grouped string. */
export function fractionToFixed(f: Fraction, places: number): string {
  const scaled = f.n * pow10(places);
  let q = scaled / f.d;
  const r = absBig(scaled % f.d);
  if (r * BigInt(2) >= f.d) q += f.n < ZERO ? -ONE : ONE;
  return formatDec(normalize({ m: q, s: places }));
}

export const fractionToNumber = (f: Fraction) => Number(f.n) / Number(f.d);
