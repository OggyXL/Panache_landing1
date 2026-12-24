/**
 * Exact decimal arithmetic on BigInt: a value is `m × 10^-s` with s ≥ 0.
 * No binary floating point is involved, so 0.1 + 0.2 is exactly 0.3.
 */

export interface Dec {
  /** Unscaled integer value. */
  m: bigint;
  /** Number of digits after the decimal point (≥ 0). */
  s: number;
}

export const ZERO = BigInt(0);
export const ONE = BigInt(1);
export const TWO = BigInt(2);
export const TEN = BigInt(10);

/** Longest number (in characters) accepted by the parser. */
export const MAX_DIGITS = 400;
/** Largest |exponent| accepted in scientific notation. */
const MAX_EXPONENT = 400;

export const pow10 = (k: number): bigint => TEN ** BigInt(k);
export const absBig = (x: bigint) => (x < ZERO ? -x : x);

const DECIMAL = /^([+-])?(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i;

/**
 * Parse "12.5", "-0.001", "1e-7", "1,23,456.78" (commas ignored) or
 * "1 234" into an exact decimal. Returns null for anything else.
 */
export function parseDecimal(text: string): Dec | null {
  const clean = text.trim().replace(/[,_\s]/g, "");
  if (clean.length === 0 || clean.length > MAX_DIGITS) return null;
  const match = DECIMAL.exec(clean);
  if (!match) return null;
  const [, sign, int = "", frac = "", exp] = match;
  if (int.length + frac.length === 0) return null;
  const e = exp === undefined ? 0 : Number(exp);
  if (Math.abs(e) > MAX_EXPONENT) return null;
  let m = BigInt(`${int}${frac}` || "0");
  let s = frac.length - e;
  if (s < 0) {
    m *= pow10(-s);
    s = 0;
  }
  return normalize({ m: sign === "-" ? -m : m, s });
}

/** Exact decimal from a JavaScript number, using its shortest form. */
export function fromNumber(x: number): Dec {
  if (!Number.isFinite(x)) throw new Error("The number is too large");
  const d = parseDecimal(String(x));
  if (!d) throw new Error("The number is too large");
  return d;
}

export const fromBigInt = (m: bigint): Dec => ({ m, s: 0 });

/** Remove trailing zeros after the decimal point. */
export function normalize(d: Dec): Dec {
  let { m, s } = d;
  if (m === ZERO) return { m: ZERO, s: 0 };
  while (s > 0 && m % TEN === ZERO) {
    m /= TEN;
    s--;
  }
  return { m, s };
}

/** Rescale to `s` places (s ≥ d.s). */
const scaleTo = (d: Dec, s: number): bigint => d.m * pow10(s - d.s);

export const add = (a: Dec, b: Dec): Dec => {
  const s = Math.max(a.s, b.s);
  return normalize({ m: scaleTo(a, s) + scaleTo(b, s), s });
};
export const neg = (a: Dec): Dec => ({ m: -a.m, s: a.s });
export const sub = (a: Dec, b: Dec): Dec => add(a, neg(b));
export const mul = (a: Dec, b: Dec): Dec =>
  normalize({ m: a.m * b.m, s: a.s + b.s });
export const isZero = (a: Dec) => a.m === ZERO;
export const sign = (a: Dec) => (a.m > ZERO ? 1 : a.m < ZERO ? -1 : 0);
export const isInteger = (a: Dec) => normalize(a).s === 0;

export function cmp(a: Dec, b: Dec): number {
  return sign(sub(a, b));
}

/** Shift the decimal point: value × 10^k. */
export function shift(a: Dec, k: number): Dec {
  if (k >= 0) {
    const s = a.s - k;
    return s >= 0 ? normalize({ m: a.m, s }) : { m: a.m * pow10(-s), s: 0 };
  }
  return normalize({ m: a.m, s: a.s - k });
}

/** Numerator and denominator of the value as a fraction m / 10^s. */
export const asFraction = (a: Dec): [bigint, bigint] => [a.m, pow10(a.s)];

export type RoundingMode =
  "half-up" | "half-down" | "half-even" | "up" | "down" | "ceiling" | "floor";

/**
 * Decide whether to move a truncated quotient q one step away from zero,
 * given the remainder r of the division by `den` (den > 0) and the sign of
 * the full value.
 */
export function shouldIncrement(
  q: bigint,
  r: bigint,
  den: bigint,
  negative: boolean,
  mode: RoundingMode,
): boolean {
  if (r === ZERO) return false;
  const twice = TWO * absBig(r);
  switch (mode) {
    case "up":
      return true;
    case "down":
      return false;
    case "ceiling":
      return !negative;
    case "floor":
      return negative;
    case "half-up":
      return twice >= den;
    case "half-down":
      return twice > den;
    case "half-even":
      return twice > den || (twice === den && absBig(q) % TWO === ONE);
  }
}

/**
 * Integer quotient of num ÷ den (den ≠ 0) rounded with the given mode.
 */
export function divRound(num: bigint, den: bigint, mode: RoundingMode): bigint {
  if (den === ZERO) throw new Error("Cannot divide by zero");
  if (den < ZERO) {
    num = -num;
    den = -den;
  }
  const q = num / den;
  const r = num % den;
  const negative = num < ZERO;
  if (!shouldIncrement(q, r, den, negative, mode)) return q;
  return negative ? q - ONE : q + ONE;
}

/**
 * Round to `places` digits after the point. Negative places round to tens
 * (−1), hundreds (−2) and so on.
 */
export function roundTo(a: Dec, places: number, mode: RoundingMode): Dec {
  if (places >= a.s) return a;
  const q = divRound(a.m, pow10(a.s - places), mode);
  if (places >= 0) return { m: q, s: places };
  return { m: q * pow10(-places), s: 0 };
}

/** Power of ten of the leading digit, e.g. 345 → 2, 0.0072 → −3. */
export function magnitude(a: Dec): number {
  if (isZero(a)) return 0;
  return absBig(a.m).toString().length - 1 - a.s;
}

/** Round to `sig` significant figures. */
export function roundSignificant(
  a: Dec,
  sig: number,
  mode: RoundingMode,
): { rounded: Dec; places: number } {
  if (isZero(a)) return { rounded: a, places: sig - 1 };
  const places = sig - 1 - magnitude(a);
  const r = roundTo(a, places, mode);
  // Rounding can carry into a new leading digit (9.996 → 10.00), so the
  // number of places to show is measured on the rounded value (10.0).
  return { rounded: normalize(r), places: sig - 1 - magnitude(r) };
}

/** Indian digit grouping for an unsigned integer string: 12,34,567. */
export function groupIndian(int: string): string {
  if (int.length <= 3) return int;
  const last = int.slice(-3);
  const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last}`;
}

/**
 * Plain decimal string (never scientific notation). `minPlaces` pads with
 * zeros, so 2.5 shown to 2 places is "2.50". Integer digits are grouped
 * Indian-style unless `group` is false.
 */
export function formatDec(
  a: Dec,
  { minPlaces = 0, group = true }: { minPlaces?: number; group?: boolean } = {},
): string {
  const places = Math.max(a.s, minPlaces);
  const digits = absBig(scaleTo(a, places))
    .toString()
    .padStart(places + 1, "0");
  const int = digits.slice(0, digits.length - places);
  const frac = digits.slice(digits.length - places);
  const sign = a.m < ZERO ? "−" : "";
  const intText = group ? groupIndian(int) : int;
  return `${sign}${intText}${places > 0 ? `.${frac}` : ""}`;
}

/** Scientific notation with up to `sig` significant figures: 1.2346 × 10^21. */
export function formatScientific(a: Dec, sig = 10): string {
  if (isZero(a)) return "0";
  const { rounded } = roundSignificant(a, sig, "half-up");
  const e = magnitude(rounded);
  const mantissa = normalize(shift(rounded, -e));
  return `${formatDec(mantissa, { group: false })} × 10^${e}`;
}

/** Plain text when short, scientific notation when the number is huge. */
export function formatAuto(a: Dec, maxLength = 40): string {
  const plain = formatDec(a);
  return plain.length <= maxLength ? plain : formatScientific(a, 15);
}

export function toNumber(a: Dec): number {
  return Number(formatDec(a, { group: false }).replace("−", "-"));
}
