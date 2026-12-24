/**
 * Exact rational arithmetic on BigInt, used by the matrix calculator and
 * the equation solver so that determinants, inverses and solutions come
 * out as exact fractions (no 0.30000000000000004 or "almost singular").
 */

export interface Q {
  /** Numerator, carries the sign. */
  n: bigint;
  /** Denominator, always > 0. */
  d: bigint;
}

const ZERO = BigInt(0);
const ONE = BigInt(1);
const TEN = BigInt(10);

const absBig = (x: bigint) => (x < ZERO ? -x : x);

export function gcdBig(a: bigint, b: bigint): bigint {
  a = absBig(a);
  b = absBig(b);
  while (b !== ZERO) [a, b] = [b, a % b];
  return a;
}

export function q(n: bigint | number, d: bigint | number = 1): Q {
  let nn = typeof n === "bigint" ? n : BigInt(n);
  let dd = typeof d === "bigint" ? d : BigInt(d);
  if (dd === ZERO) throw new Error("Cannot divide by zero");
  if (dd < ZERO) {
    nn = -nn;
    dd = -dd;
  }
  const g = gcdBig(nn, dd);
  return g > ONE ? { n: nn / g, d: dd / g } : { n: nn, d: dd };
}

export const Q0: Q = { n: ZERO, d: ONE };
export const Q1: Q = { n: ONE, d: ONE };

export const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const neg = (a: Q): Q => ({ n: -a.n, d: a.d });
export function div(a: Q, b: Q): Q {
  if (b.n === ZERO) throw new Error("Cannot divide by zero");
  return q(a.n * b.d, a.d * b.n);
}
export const isZero = (a: Q) => a.n === ZERO;
export const isInteger = (a: Q) => a.d === ONE;
export const eq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
export const cmp = (a: Q, b: Q) => {
  const diff = a.n * b.d - b.n * a.d;
  return diff === ZERO ? 0 : diff < ZERO ? -1 : 1;
};

/** Nearest double. Works for huge numerators and denominators too. */
export function toNumber(a: Q): number {
  const n = Number(a.n);
  const d = Number(a.d);
  if (Number.isFinite(n) && Number.isFinite(d)) return n / d;
  // Scale to about 20 significant digits before converting.
  const shift = absBig(a.n).toString().length - a.d.toString().length - 20;
  const scaled =
    shift >= 0
      ? a.n / (a.d * TEN ** BigInt(shift))
      : (a.n * TEN ** BigInt(-shift)) / a.d;
  return Number(scaled) * 10 ** shift;
}

const DECIMAL = /^([+-])?(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i;
const MAX_LENGTH = 40;
const MAX_EXPONENT = 40;

function parseDecimal(text: string): Q | null {
  const match = DECIMAL.exec(text);
  if (!match) return null;
  const [, sign, int = "", frac = "", exp] = match;
  if (int.length + frac.length === 0) return null;
  const e = exp === undefined ? 0 : Number(exp);
  if (Math.abs(e) > MAX_EXPONENT) return null;
  let n = BigInt(`${int}${frac}` || "0");
  let d = TEN ** BigInt(frac.length);
  if (e > 0) n *= TEN ** BigInt(e);
  if (e < 0) d *= TEN ** BigInt(-e);
  return q(sign === "-" ? -n : n, d);
}

/**
 * Parse "3", "-2.5", "1e-3" or a fraction "3/4", "-1.5/2" exactly.
 * Returns null when the text is not a number.
 */
export function parseQ(text: string): Q | null {
  const clean = text.trim().replace(/[−–]/g, "-");
  if (clean.length === 0 || clean.length > MAX_LENGTH) return null;
  const slash = clean.indexOf("/");
  if (slash === -1) return parseDecimal(clean);
  const top = parseDecimal(clean.slice(0, slash));
  const bottom = parseDecimal(clean.slice(slash + 1));
  if (!top || !bottom || isZero(bottom)) return null;
  return div(top, bottom);
}

/** Exact rational of a finite double, from its shortest decimal form. */
export function fromNumber(x: number): Q {
  if (!Number.isFinite(x)) throw new Error("The number is too large");
  const r = parseDecimal(String(x));
  if (r) return r;
  // Very large or tiny doubles: go through toExponential.
  const viaExp = parseDecimal(x.toExponential());
  if (!viaExp) throw new Error("The number is too large or too small");
  return viaExp;
}

/** "3", "−3/4". Uses a real minus sign for display. */
export function formatQ(a: Q): string {
  const sign = a.n < ZERO ? "−" : "";
  const n = absBig(a.n).toString();
  return a.d === ONE ? `${sign}${n}` : `${sign}${n}/${a.d}`;
}

/** Fraction when it is short, otherwise a decimal approximation. */
export function formatQAuto(a: Q, maxLength = 12): string {
  const exact = formatQ(a);
  if (a.d === ONE || exact.length <= maxLength) return exact;
  return formatDecimal(toNumber(a));
}

/**
 * Decimal display with up to `digits` significant digits, in scientific
 * notation outside 10^-6 … 10^15. With `grouped`, uses Indian digit
 * grouping (12,34,567.5); without it the text can be pasted back into
 * matrix or polynomial inputs.
 */
export function formatDecimal(x: number, grouped = false, digits = 10): string {
  if (!Number.isFinite(x)) return x > 0 ? "∞" : x < 0 ? "−∞" : "undefined";
  if (x === 0) return "0";
  const abs = Math.abs(x);
  if (abs >= 1e15 || abs < 1e-6)
    return x
      .toExponential(digits - 1)
      .replace(/\.?0+e/, "e")
      .replace(/e\+?(-?\d+)/, " × 10^$1")
      .replace(/^-/, "−");
  const rounded = Number(x.toPrecision(digits));
  const text = grouped
    ? new Intl.NumberFormat("en-IN", { maximumFractionDigits: 12 }).format(
        rounded,
      )
    : String(rounded);
  return text.replace(/^-/, "−");
}

/** Grouped decimal for result rows. */
export const fmt = (x: number, digits = 10) => formatDecimal(x, true, digits);
