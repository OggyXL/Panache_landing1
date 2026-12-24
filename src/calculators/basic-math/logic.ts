/**
 * Pure maths for the basic calculators. Exact arithmetic lives in
 * decimal.ts (decimals), rational.ts (fractions) and number-theory.ts
 * (primes, GCD, factorials); this module combines them per calculator.
 */
import { median, sum, validateData } from "../statistics/logic";
import {
  absBig,
  add,
  type Dec,
  isZero,
  mul,
  normalize,
  ONE,
  parseDecimal,
  pow10,
  sub,
  ZERO,
} from "./decimal";
import {
  divisorCount,
  divisors,
  divisorSum,
  euclidSteps,
  factorize,
  formatFactors,
  gcdBig,
  isPrime,
  lcmBig,
  nextPrime,
  previousPrime,
  simplifyRadical,
} from "./number-theory";
import {
  addF,
  divF,
  type Fraction,
  formatFraction,
  makeFraction,
  mulF,
  parseFraction,
  subF,
} from "./rational";

export * from "./decimal";
export * from "./number-theory";
export * from "./rational";

export const MAX_SAFE = Number.MAX_SAFE_INTEGER;
export const MAX_SAFE_BIG = BigInt(MAX_SAFE);

// ---------- Parsing ----------

/** Parse a fraction field, throwing a helpful message when it is invalid. */
export function requireFraction(text: string, label: string): Fraction {
  const f = parseFraction(text);
  if (!f)
    throw new Error(
      `${label} is not a valid fraction. Use forms like 3/4, 1 1/2, -2/3 or 0.75`,
    );
  return f;
}

/** Parse an exact decimal field, throwing a helpful message when invalid. */
export function requireDecimal(text: string, label: string): Dec {
  const d = parseDecimal(text);
  if (!d)
    throw new Error(
      `${label} is not a valid number. Use digits with an optional decimal point, e.g. 12.75 or -0.004`,
    );
  return d;
}

export const MAX_INTEGERS = 50;

/** Whole numbers separated by commas, spaces or new lines. */
export function parseIntegerList(
  text: string,
  minCount = 2,
  maxCount = MAX_INTEGERS,
): bigint[] {
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  const bad = tokens.filter((t) => !/^[+-]?\d+$/.test(t));
  if (bad.length)
    throw new Error(
      `Enter whole numbers only. Not a whole number: ${bad
        .slice(0, 3)
        .map((t) => `"${t}"`)
        .join(", ")}`,
    );
  if (tokens.length < minCount)
    throw new Error(`Enter at least ${minCount} whole numbers`);
  if (tokens.length > maxCount)
    throw new Error(`Enter at most ${maxCount} numbers`);
  const values = tokens.map((t) => BigInt(t));
  if (values.some((v) => absBig(v) > MAX_SAFE_BIG))
    throw new Error("Each number must be at most 9,007,199,254,740,991");
  return values;
}

// ---------- Fractions ----------

export type Operation = "add" | "subtract" | "multiply" | "divide";

export const OPERATION_SYMBOL: Record<Operation, string> = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
};

/** Fraction arithmetic with worked steps. */
export function fractionArithmetic(
  a: Fraction,
  op: Operation,
  b: Fraction,
): { result: Fraction; steps: string[] } {
  const A = formatFraction(a);
  const B = formatFraction(b);
  const show = (n: bigint, d: bigint) => `${n}/${d}`;
  const steps: string[] = [`Write both as fractions: ${A} and ${B}`];
  let result: Fraction;
  if (op === "add" || op === "subtract") {
    const sym = OPERATION_SYMBOL[op];
    const common = lcmBig(a.d, b.d);
    const an = a.n * (common / a.d);
    const bn = b.n * (common / b.d);
    const n = op === "add" ? an + bn : an - bn;
    if (a.d !== b.d)
      steps.push(
        `Common denominator: LCM(${a.d}, ${b.d}) = ${common}, so ${A} = ${show(an, common)} and ${B} = ${show(bn, common)}`,
      );
    steps.push(
      `${op === "add" ? "Add" : "Subtract"} the numerators: ${an} ${sym} ${bn < ZERO ? `(${bn})` : bn} = ${n}, giving ${show(n, common)}`,
    );
    result = op === "add" ? addF(a, b) : subF(a, b);
    if (result.d !== common || result.n !== n)
      steps.push(
        `Simplify by dividing by ${gcdBig(n, common)}: ${formatFraction(result)}`,
      );
  } else if (op === "multiply") {
    const n = a.n * b.n;
    const d = a.d * b.d;
    steps.push(
      `Multiply numerators and denominators: (${a.n} × ${b.n}) / (${a.d} × ${b.d}) = ${show(n, d)}`,
    );
    result = mulF(a, b);
    if (result.d !== d)
      steps.push(
        `Simplify by dividing by ${gcdBig(n, d)}: ${formatFraction(result)}`,
      );
  } else {
    if (b.n === ZERO) throw new Error("Cannot divide by zero");
    const flipped = makeFraction(b.d, b.n);
    steps.push(
      `Dividing by ${B} is multiplying by its reciprocal ${formatFraction(flipped)}`,
    );
    const n = a.n * flipped.n;
    const d = a.d * flipped.d;
    steps.push(
      `Multiply: (${a.n} × ${flipped.n}) / (${a.d} × ${flipped.d}) = ${show(n, d)}`,
    );
    result = divF(a, b);
    if (result.d !== d)
      steps.push(
        `Simplify by dividing by ${gcdBig(n, d)}: ${formatFraction(result)}`,
      );
  }
  return { result, steps };
}

// ---------- Decimals ----------

/** Exact +, −, × of decimals; division returns a fraction for expansion. */
export function decimalArithmetic(
  a: Dec,
  op: Operation,
  b: Dec,
): Dec | Fraction {
  if (op === "add") return add(a, b);
  if (op === "subtract") return sub(a, b);
  if (op === "multiply") return mul(a, b);
  if (isZero(b)) throw new Error("Cannot divide by zero");
  return makeFraction(a.m * pow10(b.s), b.m * pow10(a.s));
}

// ---------- Average ----------

export interface AverageResult {
  count: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  weighted?: { weightSum: number; mean: number };
}

export function average(valuesText: string, weightsText?: string) {
  const values = validateData(valuesText);
  const result: AverageResult = {
    count: values.length,
    sum: sum(values),
    mean: sum(values) / values.length,
    median: median(values),
    min: Math.min(...values),
    max: Math.max(...values),
  };
  if (weightsText) {
    const weights = validateData(weightsText);
    if (weights.length !== values.length)
      throw new Error(
        `Enter one weight per value: ${values.length} values but ${weights.length} weights`,
      );
    if (weights.some((w) => w < 0))
      throw new Error("Weights cannot be negative");
    const weightSum = sum(weights);
    if (weightSum === 0) throw new Error("The weights cannot all be zero");
    const weighted = sum(values.map((v, i) => v * weights[i])) / weightSum;
    result.weighted = { weightSum, mean: weighted };
  }
  return result;
}

// ---------- Roots ----------

/** Largest integer r with r^k ≤ n (n ≥ 0). */
export function integerRoot(n: bigint, k: 2 | 3): bigint {
  if (n < ZERO) throw new Error("Enter a non-negative number");
  if (n < BigInt(2)) return n;
  let r = BigInt(Math.floor(Math.pow(Number(n), 1 / k)));
  const K = BigInt(k);
  while (r ** K > n) r -= ONE;
  while ((r + ONE) ** K <= n) r += ONE;
  return r;
}

/**
 * Simplified radical for a whole number, e.g. "6√2" for √72, "3" for √9
 * or "−2∛2" for ∛−16. Returns null for non-integers.
 */
export function radicalForm(x: number, k: 2 | 3): string | null {
  if (!Number.isInteger(x) || Math.abs(x) > MAX_SAFE) return null;
  if (x === 0) return "0";
  const symbol = k === 2 ? "√" : "∛";
  const negative = x < 0;
  if (negative && k === 2) return null;
  const { outside, inside } = simplifyRadical(BigInt(Math.abs(x)), k);
  const sign = negative ? "−" : "";
  if (inside === ONE) return `${sign}${outside}`;
  return `${sign}${outside === ONE ? "" : outside}${symbol}${inside}`;
}

// ---------- Primes ----------

export interface PrimeReport {
  n: number;
  prime: boolean;
  /** "prime", "composite" or "neither" for 0 and 1. */
  kind: "prime" | "composite" | "neither";
  factors: [bigint, number][];
  factorText: string;
  divisorCount: number;
  divisorSum: bigint | null;
  divisorList: bigint[] | null;
  previous: bigint | null;
  next: bigint;
  smallestFactor: bigint | null;
}

/** Divisors are listed in full only when there are at most this many. */
export const MAX_LISTED_DIVISORS = 64;

export function primeReport(n: number): PrimeReport {
  if (!Number.isInteger(n) || n < 0 || n > MAX_SAFE)
    throw new Error("Enter a whole number from 0 to 9,007,199,254,740,991");
  const big = BigInt(n);
  const prime = isPrime(big);
  const kind = n < 2 ? "neither" : prime ? "prime" : "composite";
  const factors = n >= 1 ? factorize(big) : [];
  const count = n === 0 ? 0 : divisorCount(factors);
  return {
    n,
    prime,
    kind,
    factors,
    factorText: formatFactors(factors),
    divisorCount: count,
    divisorSum: n === 0 ? null : divisorSum(factors),
    divisorList:
      n > 0 && count <= MAX_LISTED_DIVISORS ? divisors(factors) : null,
    previous: previousPrime(big),
    next: nextPrime(big),
    smallestFactor: kind === "composite" ? factors[0][0] : null,
  };
}

// ---------- LCM and HCF ----------

const nonZero = (xs: bigint[]) => xs.filter((x) => x !== ZERO);

export function hcfOf(xs: bigint[]): bigint {
  const g = xs.reduce((acc, x) => gcdBig(acc, x), ZERO);
  if (g === ZERO) throw new Error("The HCF of only zeros is not defined");
  return g;
}

export function lcmOf(xs: bigint[]): bigint {
  return xs.reduce((acc, x) => lcmBig(acc, x), ONE);
}

/** Euclid's algorithm applied number by number, as steps. */
export function hcfSteps(xs: bigint[]): string[] {
  const steps: string[] = [];
  let acc = absBig(xs[0]);
  for (const [i, x] of xs.slice(1).entries()) {
    const next = gcdBig(acc, x);
    if (acc !== ZERO && x !== ZERO) {
      steps.push(`HCF(${acc}, ${absBig(x)}) by Euclid's algorithm:`);
      steps.push(...euclidSteps(acc, x).map((s) => `• ${s}`));
    }
    steps.push(`HCF of the first ${i + 2} numbers = ${next}`);
    acc = next;
  }
  return steps;
}

export function lcmSteps(xs: bigint[]): string[] {
  const steps: string[] = [];
  let acc = absBig(xs[0]);
  for (const [i, x] of xs.slice(1).entries()) {
    const next = lcmBig(acc, x);
    if (acc === ZERO || x === ZERO)
      steps.push(`LCM of the first ${i + 2} numbers is 0, because one is 0`);
    else
      steps.push(
        `Numbers 1–${i + 2}: LCM(${acc}, ${absBig(x)}) = ${acc} × ${absBig(x)} ÷ HCF(${acc}, ${absBig(x)}) = ${acc * absBig(x)} ÷ ${gcdBig(acc, x)} = ${next}`,
      );
    acc = next;
  }
  return steps;
}

/** Prime factorisation of each non-zero number, for the table. */
export function factorTable(xs: bigint[]): string[][] {
  return nonZero(xs).map((x) => [
    x.toString(),
    absBig(x) === ONE ? "1" : formatFactors(factorize(x)),
  ]);
}

// ---------- Modulo ----------

export interface DivisionResult {
  quotient: bigint;
  remainder: Dec;
}

export interface ModuloResult {
  truncated: DivisionResult;
  floored: DivisionResult;
  euclidean: DivisionResult;
}

/**
 * Remainders of a ÷ n under the three common conventions:
 * truncated (sign of a; C, Java, JavaScript %), floored (sign of n;
 * Python %, Excel MOD) and Euclidean (never negative).
 */
export function modulo(a: Dec, n: Dec): ModuloResult {
  if (isZero(n)) throw new Error("The divisor cannot be zero");
  const s = Math.max(a.s, n.s);
  const A = a.m * pow10(s - a.s);
  const N = n.m * pow10(s - n.s);
  const asDec = (m: bigint) => normalize({ m, s });
  const qt = A / N;
  const rt = A - qt * N;
  const truncated = { quotient: qt, remainder: asDec(rt) };
  let qf = qt;
  let rf = rt;
  if (rt !== ZERO && rt < ZERO !== N < ZERO) {
    qf = qt - ONE;
    rf = rt + N;
  }
  let qe = qt;
  let re = rt;
  if (rt < ZERO) {
    re = rt + absBig(N);
    qe = N > ZERO ? qt - ONE : qt + ONE;
  }
  return {
    truncated,
    floored: { quotient: qf, remainder: asDec(rf) },
    euclidean: { quotient: qe, remainder: asDec(re) },
  };
}
