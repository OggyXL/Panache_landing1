/**
 * Pure maths for the advanced maths calculators: trigonometry, logarithms,
 * exponents, counting (BigInt), probability, quadratics and linear
 * equations. Matrices, complex numbers, polynomials and calculus live in
 * their own modules in this folder.
 */
import { cleanFloat } from "@/lib/expression";
import { eliminate, type Matrix } from "./matrix";
import {
  Q0,
  Q1,
  add,
  div,
  formatDecimal,
  formatQ,
  fromNumber,
  isZero,
  mul,
  neg,
  sub,
  toNumber,
  type Q,
} from "./rational";

const DEG = Math.PI / 180;
const ZERO = BigInt(0);
const ONE = BigInt(1);

/** Snap values that are rounding noise away from a whole number. */
export function tidy(x: number): number {
  if (Math.abs(x) < 1e-13) return 0;
  const r = Math.round(x);
  if (Math.abs(x - r) < 1e-12 * Math.max(1, Math.abs(x))) return r;
  return cleanFloat(x);
}

// ---- Trigonometry ------------------------------------------------------

export type TrigName = "sin" | "cos" | "tan" | "csc" | "sec" | "cot";
export const TRIG_NAMES: TrigName[] = [
  "sin",
  "cos",
  "tan",
  "csc",
  "sec",
  "cot",
];

/** Exact values at 0°, 15°, …, 90° (null = undefined). */
const EXACT: Record<number, Record<TrigName, string | null>> = {
  0: { sin: "0", cos: "1", tan: "0", csc: null, sec: "1", cot: null },
  15: {
    sin: "(√6 − √2)/4",
    cos: "(√6 + √2)/4",
    tan: "2 − √3",
    csc: "√6 + √2",
    sec: "√6 − √2",
    cot: "2 + √3",
  },
  30: {
    sin: "1/2",
    cos: "√3/2",
    tan: "√3/3",
    csc: "2",
    sec: "2√3/3",
    cot: "√3",
  },
  45: { sin: "√2/2", cos: "√2/2", tan: "1", csc: "√2", sec: "√2", cot: "1" },
  60: {
    sin: "√3/2",
    cos: "1/2",
    tan: "√3",
    csc: "2√3/3",
    sec: "2",
    cot: "√3/3",
  },
  75: {
    sin: "(√6 + √2)/4",
    cos: "(√6 − √2)/4",
    tan: "2 + √3",
    csc: "√6 − √2",
    sec: "√6 + √2",
    cot: "2 − √3",
  },
  90: { sin: "1", cos: "0", tan: null, csc: "1", sec: null, cot: "0" },
};

export interface TrigValue {
  name: TrigName;
  /** null when undefined (e.g. tan 90°). */
  value: number | null;
  /** Exact form for multiples of 15°, else null. */
  exact: string | null;
}

export interface TrigResult {
  degrees: number;
  radians: number;
  /** Angle reduced to [0°, 360°). */
  normalized: number;
  reference: number;
  /** 1–4, or 0 when the angle lies on an axis. */
  quadrant: number;
  values: TrigValue[];
  special: boolean;
}

function negateExact(s: string): string {
  if (s === "0") return s;
  if (s.startsWith("−")) return s.slice(1);
  if (s.startsWith("(")) return `−${s}`;
  return /^[\d√]+(\/\d+)?$/.test(s) || /^\d*√\d+\/\d+$/.test(s)
    ? `−${s}`
    : `−(${s})`;
}

/** All six trig functions of an angle, with exact values at multiples of 15°. */
export function trigonometry(angle: number, unit: "deg" | "rad"): TrigResult {
  if (!Number.isFinite(angle)) throw new Error("Enter a finite angle");
  if (Math.abs(angle) > 1e9)
    throw new Error("Use an angle between −1,000,000,000 and 1,000,000,000");
  const degrees = unit === "deg" ? angle : angle / DEG;
  const radians = unit === "rad" ? angle : angle * DEG;
  let normalized = ((degrees % 360) + 360) % 360;
  const nearest15 = Math.round(normalized / 15) * 15;
  const special = Math.abs(normalized - nearest15) < 1e-9;
  if (special) normalized = nearest15 % 360;
  else normalized = cleanFloat(normalized, 12);

  let reference: number;
  let sinSign: number;
  let cosSign: number;
  let quadrant: number;
  if (normalized <= 90) {
    reference = normalized;
    sinSign = 1;
    cosSign = 1;
    quadrant = normalized === 0 || normalized === 90 ? 0 : 1;
  } else if (normalized <= 180) {
    reference = 180 - normalized;
    sinSign = 1;
    cosSign = -1;
    quadrant = normalized === 180 ? 0 : 2;
  } else if (normalized <= 270) {
    reference = normalized - 180;
    sinSign = -1;
    cosSign = -1;
    quadrant = normalized === 270 ? 0 : 3;
  } else {
    reference = 360 - normalized;
    sinSign = -1;
    cosSign = 1;
    quadrant = 4;
  }

  const signOf: Record<TrigName, number> = {
    sin: sinSign,
    csc: sinSign,
    cos: cosSign,
    sec: cosSign,
    tan: sinSign * cosSign,
    cot: sinSign * cosSign,
  };

  let values: TrigValue[];
  if (special) {
    const row = EXACT[reference];
    values = TRIG_NAMES.map((name) => {
      const base = row[name];
      if (base === null) return { name, value: null, exact: null };
      const exact = signOf[name] < 0 ? negateExact(base) : base;
      const r = reference * DEG;
      const magnitude = {
        sin: Math.sin(r),
        cos: Math.cos(r),
        tan: Math.tan(r),
        csc: 1 / Math.sin(r),
        sec: 1 / Math.cos(r),
        cot: 1 / Math.tan(r),
      }[name];
      return { name, value: tidy(signOf[name] * Math.abs(magnitude)), exact };
    });
  } else {
    const r = normalized * DEG;
    const s = Math.sin(r);
    const c = Math.cos(r);
    const safe = (x: number, d: number) =>
      Math.abs(d) < 1e-15 ? null : cleanFloat(x / d);
    values = [
      { name: "sin", value: cleanFloat(s), exact: null },
      { name: "cos", value: cleanFloat(c), exact: null },
      { name: "tan", value: safe(s, c), exact: null },
      { name: "csc", value: safe(1, s), exact: null },
      { name: "sec", value: safe(1, c), exact: null },
      { name: "cot", value: safe(c, s), exact: null },
    ];
  }
  return {
    degrees: cleanFloat(degrees),
    radians: cleanFloat(radians),
    normalized,
    reference: cleanFloat(reference, 12),
    quadrant,
    values,
    special,
  };
}

/** "π/6", "−3π/4", "π", "0" for angles that are multiples of 15°, else null. */
export function piMultiple(degrees: number): string | null {
  const k = Math.round(degrees / 15);
  if (Math.abs(degrees - k * 15) > 1e-9) return null;
  if (k === 0) return "0";
  const g = gcd(Math.abs(k), 12);
  const n = k / g;
  const d = 12 / g;
  const top =
    n === 1 ? "π" : n === -1 ? "−π" : `${n < 0 ? "−" : ""}${Math.abs(n)}π`;
  return d === 1 ? top : `${top}/${d}`;
}

// ---- Inverse trigonometry ----------------------------------------------

export type InverseName = "asin" | "acos" | "atan" | "acsc" | "asec" | "acot";

export const INVERSE_RANGE: Record<InverseName, string> = {
  asin: "−90° to 90° (−π/2 to π/2)",
  acos: "0° to 180° (0 to π)",
  atan: "between −90° and 90° (−π/2 to π/2), not including the ends",
  acsc: "−90° to 90°, excluding 0°",
  asec: "0° to 180°, excluding 90°",
  acot: "between 0° and 180° (0 to π), not including the ends",
};

/** Principal value in radians. Throws with an explanation outside the domain. */
export function inverseTrig(name: InverseName, x: number): number {
  if (!Number.isFinite(x)) throw new Error("Enter a finite number");
  switch (name) {
    case "asin":
    case "acos":
      if (x < -1 || x > 1)
        throw new Error(
          `${name}(x) needs −1 ≤ x ≤ 1, because ${name === "asin" ? "sine" : "cosine"} of a real angle is never above 1 or below −1. ${x} is outside that range, so there is no real angle.`,
        );
      return name === "asin" ? Math.asin(x) : Math.acos(x);
    case "atan":
      return Math.atan(x);
    case "acsc":
    case "asec":
      if (Math.abs(x) < 1)
        throw new Error(
          `${name}(x) needs x ≤ −1 or x ≥ 1, because ${name === "acsc" ? "csc = 1/sin" : "sec = 1/cos"} is never between −1 and 1.`,
        );
      return name === "acsc" ? Math.asin(1 / x) : Math.acos(1 / x);
    case "acot":
      return Math.PI / 2 - Math.atan(x);
  }
}

/** atan2(y, x): the angle of the point (x, y), in (−π, π]. */
export function atan2(y: number, x: number): number {
  if (x === 0 && y === 0)
    throw new Error("The angle of the point (0, 0) is undefined");
  return Math.atan2(y, x);
}

// ---- Logarithms --------------------------------------------------------

function checkBase(base: number) {
  if (!(base > 0)) throw new Error("The base must be greater than 0");
  if (base === 1)
    throw new Error("The base cannot be 1, because 1 to any power is 1");
}

export function logarithm(x: number, base: number): number {
  if (!(x > 0))
    throw new Error(
      "The logarithm is only defined for numbers greater than 0 (no power of a positive base gives 0 or a negative number)",
    );
  checkBase(base);
  if (base === 10) return tidy(Math.log10(x));
  if (base === 2) return tidy(Math.log2(x));
  return tidy(Math.log(x) / Math.log(base));
}

/** Solve log_b(x) = y for x: x = b^y. */
export function antilog(base: number, y: number): number {
  checkBase(base);
  const x = base ** y;
  if (!Number.isFinite(x)) throw new Error("The result is too large");
  return cleanFloat(x);
}

/** Solve log_b(x) = y for b: b = x^(1/y). */
export function solveLogBase(x: number, y: number): number {
  if (!(x > 0)) throw new Error("x must be greater than 0");
  if (y === 0)
    throw new Error(
      "log_b(x) = 0 only when x = 1, and then every base works, so the base cannot be found",
    );
  if (x === 1)
    throw new Error("log_b(1) = 0 for every base, so y would have to be 0");
  const b = x ** (1 / y);
  if (!Number.isFinite(b) || b <= 0)
    throw new Error("The base is out of range");
  return cleanFloat(b);
}

/** A simple fraction p/q (q ≤ maxDen) within tolerance of x, or null. */
export function simpleFraction(
  x: number,
  maxDen = 12,
): { n: number; d: number } | null {
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(x * d);
    if (
      Math.abs(x * d - n) < 1e-9 * Math.max(1, Math.abs(x * d)) &&
      Math.abs(n) < 1e9
    )
      return { n, d };
  }
  return null;
}

// ---- Exponents -------------------------------------------------------------

export interface PowerResult {
  /** Real value, or null when the power is not a real number. */
  value: number | null;
  /** Principal complex value when the real one does not exist. */
  complex?: { re: number; im: number };
  /** Exact integer or fraction when the result is a whole number (or its reciprocal), up to 3,000 digits. */
  exact?: string;
  steps: string[];
  note?: string;
}

const MAX_EXACT_DIGITS = 3000;

const rootName = (d: bigint) =>
  d === BigInt(2)
    ? "square root"
    : d === BigInt(3)
      ? "cube root"
      : `${d}th root`;

/**
 * a^b where b is a rational (parsed exactly from text like "2/3" or "0.5").
 * Handles a negative base with a fractional exponent: real when the
 * exponent's denominator (in lowest terms) is odd.
 */
export function power(a: number, b: Q): PowerResult {
  const bNum = toNumber(b);
  const bText = formatQ(b);
  const steps: string[] = [];
  const isInt = b.d === ONE;
  if (a === 0) {
    if (b.n > ZERO)
      return { value: 0, exact: "0", steps: ["0 to any positive power is 0"] };
    if (b.n === ZERO)
      return {
        value: 1,
        exact: "1",
        steps: [
          "0⁰ is taken as 1 by convention (as in algebra and combinatorics)",
        ],
        note: "0⁰ is sometimes left undefined in calculus; most textbooks and calculators use 1.",
      };
    throw new Error(
      "0 raised to a negative power is undefined (it means dividing by 0)",
    );
  }
  if (b.n < ZERO)
    steps.push(`A negative exponent means a reciprocal: a^(−n) = 1 ÷ aⁿ`);
  if (!isInt)
    steps.push(
      `A fractional exponent p/q means the q-th root raised to the power p: a^(${bText.replace("−", "")}) = (${rootName(b.d)} of a)^${(b.n < ZERO ? -b.n : b.n).toString()}`,
    );

  let value: number;
  if (a > 0) {
    value = a ** bNum;
  } else if (isInt) {
    value = a ** bNum;
    steps.push(
      `The base is negative and the exponent is ${b.n % BigInt(2) === ZERO ? "even, so the result is positive" : "odd, so the result is negative"}`,
    );
  } else if (b.d % BigInt(2) === ONE) {
    const sign = b.n % BigInt(2) === ZERO ? 1 : -1;
    value = sign * Math.abs(a) ** bNum;
    steps.push(
      `The root index ${b.d} is odd, so the root of a negative number is real: (${String(a).replace("-", "−")})^(${bText}) = ${sign < 0 ? "−" : ""}${Math.abs(a)}^(${bText})`,
    );
  } else {
    const r = Math.abs(a) ** bNum;
    const t = Math.PI * bNum;
    steps.push(
      `The root index ${b.d} is even, and an even root of a negative number is not real`,
    );
    return {
      value: null,
      complex: { re: tidy(r * Math.cos(t)), im: tidy(r * Math.sin(t)) },
      steps: [
        ...steps,
        `Principal complex value: |a|^b × (cos πb + i sin πb) = ${cleanFloat(r)} × (cos ${cleanFloat(t, 8)} + i sin ${cleanFloat(t, 8)})`,
      ],
      note: "A negative base with an even root (like (−8)^(1/2)) has no real value. The complex value shown is the principal one.",
    };
  }

  let exact: string | undefined;
  if (Number.isInteger(a) && Math.abs(a) <= 1e15 && isInt) {
    const k = b.n < ZERO ? -b.n : b.n;
    const digits = Number(k) * Math.log10(Math.abs(a));
    if (digits <= MAX_EXACT_DIGITS) {
      const big = BigInt(a) ** k;
      const magnitude = big < ZERO ? -big : big;
      const sign = big < ZERO ? "−" : "";
      exact =
        b.n < ZERO && magnitude !== ONE
          ? `${sign}1/${magnitude}`
          : `${sign}${magnitude}`;
    }
  } else {
    const tidied = tidy(value);
    if (Number.isInteger(tidied) && Math.abs(tidied) < 1e15) {
      value = tidied;
      exact = String(tidied).replace("-", "−");
    }
  }
  // value may be ±Infinity or 0 when it overflows a double; callers show
  // the exact digits or a log-based estimate instead.
  return { value: cleanFloat(value), exact, steps };
}

/** Solve a^x = y for x. */
export function solveExponent(a: number, y: number): number {
  if (!(a > 0) || a === 1)
    throw new Error(
      "Use a base greater than 0 and not equal to 1 (other bases do not give a unique exponent)",
    );
  if (!(y > 0))
    throw new Error(
      "A positive base raised to any real power is positive, so the result must be greater than 0",
    );
  return tidy(Math.log(y) / Math.log(a));
}

/** Solve x^b = y for x. Returns the real solutions (one or two). */
export function solveBase(b: number, y: number): number[] {
  if (b === 0)
    throw new Error(
      "x⁰ = 1 for every x ≠ 0, so the base cannot be found from exponent 0",
    );
  const evenInteger = Number.isInteger(b) && b % 2 === 0;
  const oddInteger = Number.isInteger(b) && !evenInteger;
  if (y === 0) {
    if (b < 0) throw new Error("x^b with a negative exponent is never 0");
    return [0];
  }
  if (y < 0) {
    if (!oddInteger)
      throw new Error(
        "A negative result needs a negative base and an odd whole-number exponent; for other exponents there is no real base",
      );
    return [-tidy(Math.abs(y) ** (1 / b))];
  }
  const root = tidy(y ** (1 / b));
  if (!Number.isFinite(root)) throw new Error("The base is too large to show");
  return evenInteger ? [-root, root] : [root];
}

// ---- Counting (exact, BigInt) ------------------------------------------------

export const MAX_N = 1000;

function checkCount(n: number, r: number) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0)
    throw new Error("n and r must be whole numbers ≥ 0");
  if (n > MAX_N || r > MAX_N) throw new Error(`Use n and r up to ${MAX_N}`);
}

/** n × (n−1) × … × (n−r+1). */
export function permutations(n: number, r: number, repetition = false): bigint {
  checkCount(n, r);
  if (repetition) return BigInt(n) ** BigInt(r);
  if (r > n)
    throw new Error(
      "Without repetition r cannot be larger than n (you cannot pick more items than exist)",
    );
  let result = ONE;
  for (let k = n - r + 1; k <= n; k++) result *= BigInt(k);
  return result;
}

/** n! / (r! (n−r)!), or C(n+r−1, r) with repetition. */
export function combinations(n: number, r: number, repetition = false): bigint {
  checkCount(n, r);
  if (repetition) {
    if (n === 0) return r === 0 ? ONE : ZERO;
    return binomial(n + r - 1, r);
  }
  if (r > n)
    throw new Error(
      "Without repetition r cannot be larger than n (you cannot choose more items than exist)",
    );
  return binomial(n, r);
}

function binomial(n: number, r: number): bigint {
  const k = Math.min(r, n - r);
  let result = ONE;
  for (let i = 0; i < k; i++) result = (result * BigInt(n - i)) / BigInt(i + 1);
  return result;
}

/** Indian digit grouping for a BigInt: 1,23,45,678. */
export function groupIndian(x: bigint): string {
  const negative = x < ZERO;
  const s = (negative ? -x : x).toString();
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest
    ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}`
    : last3;
  return `${negative ? "−" : ""}${grouped}`;
}

/** "≈ 4.0239 × 10^2567" style summary of a huge integer. */
export function scientificBig(x: bigint, digits = 6): string {
  const s = (x < ZERO ? -x : x).toString();
  const sign = x < ZERO ? "−" : "";
  if (s.length <= 15) return `${sign}${groupIndian(x < ZERO ? -x : x)}`;
  const mantissa = `${s[0]}.${s.slice(1, digits)}`.replace(/\.?0+$/, "");
  return `${sign}${mantissa} × 10^${s.length - 1}`;
}

// ---- Probability -------------------------------------------------------------

function checkP(p: number, label: string) {
  if (!(p >= 0 && p <= 1))
    throw new Error(
      `${label} must be between 0 and 1 (for example 0.25 for 25%)`,
    );
}

export function singleEvent(favourable: number, total: number) {
  if (!(total > 0))
    throw new Error("The total number of outcomes must be greater than 0");
  if (favourable < 0 || favourable > total)
    throw new Error("Favourable outcomes must be between 0 and the total");
  const p = favourable / total;
  return {
    p,
    notP: 1 - p,
    oddsFor: [favourable, total - favourable] as const,
  };
}

export type Relation = "independent" | "exclusive" | "overlap";

export function twoEvents(
  pA: number,
  pB: number,
  relation: Relation,
  pAB?: number,
) {
  checkP(pA, "P(A)");
  checkP(pB, "P(B)");
  let and: number;
  if (relation === "independent") and = pA * pB;
  else if (relation === "exclusive") {
    if (pA + pB > 1 + 1e-12)
      throw new Error(
        "Mutually exclusive events cannot have P(A) + P(B) above 1, since at most one of them happens",
      );
    and = 0;
  } else {
    if (pAB === undefined) throw new Error("Enter P(A and B)");
    checkP(pAB, "P(A and B)");
    if (pAB > Math.min(pA, pB) + 1e-12)
      throw new Error("P(A and B) cannot be larger than P(A) or P(B)");
    if (pA + pB - pAB > 1 + 1e-12)
      throw new Error(
        "These values give P(A or B) above 1; P(A and B) must be at least P(A) + P(B) − 1",
      );
    and = pAB;
  }
  const or = pA + pB - and;
  return {
    and: cleanFloat(and),
    or: cleanFloat(or),
    notA: cleanFloat(1 - pA),
    notB: cleanFloat(1 - pB),
    neither: cleanFloat(1 - or),
    exactlyOne: cleanFloat(or - and),
    aGivenB: pB > 0 ? cleanFloat(and / pB) : null,
    bGivenA: pA > 0 ? cleanFloat(and / pA) : null,
  };
}

/** P(at least once in n independent trials) = 1 − (1 − p)^n. */
export function atLeastOnce(p: number, n: number) {
  checkP(p, "The probability per trial");
  if (!Number.isInteger(n) || n < 1)
    throw new Error("The number of trials must be a whole number ≥ 1");
  // log1p keeps precision for tiny p.
  const never = p === 1 ? 0 : Math.exp(n * Math.log1p(-p));
  const trialsFor = (target: number) =>
    p === 0
      ? null
      : p === 1
        ? 1
        : Math.ceil(Math.log1p(-target) / Math.log1p(-p) - 1e-9);
  return {
    atLeastOnce: 1 - never,
    never,
    expected: n * p,
    trialsFor50: trialsFor(0.5),
    trialsFor95: trialsFor(0.95),
  };
}

// ---- Quadratic equations --------------------------------------------------

export interface QuadraticResult {
  discriminant: number;
  kind: "two real" | "one real" | "complex";
  /** Real roots (sorted) or, for complex roots, re ± im·i. */
  roots: number[];
  complex?: { re: number; im: number };
  vertex: { x: number; y: number };
  /** Exact forms such as "(3 ± √5)/2", when a, b, c are integers. */
  exactRoots?: string[];
  factored?: string;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Largest k with k² dividing n: √n = k√m. */
function simplifySqrt(n: number): [number, number] {
  let k = 1;
  let m = n;
  for (let f = 2; f * f <= m; f++) {
    while (m % (f * f) === 0) {
      k *= f;
      m /= f * f;
    }
  }
  return [k, m];
}

const signed = (x: number) =>
  x < 0 ? `− ${formatDecimal(-x)}` : `+ ${formatDecimal(x)}`;
const fracText = (n: number, d: number) => {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  n /= g;
  d /= g;
  return d === 1
    ? `${n}`.replace("-", "−")
    : `${n < 0 ? "−" : ""}${Math.abs(n)}/${d}`;
};

export function quadratic(a: number, b: number, c: number): QuadraticResult {
  if (a === 0)
    throw new Error(
      "a cannot be 0, otherwise the equation is linear (bx + c = 0), not quadratic",
    );
  const D = b * b - 4 * a * c;
  const vertex = { x: tidy(-b / (2 * a)), y: tidy(c - (b * b) / (4 * a)) };
  const integers = [a, b, c].every(
    (v) => Number.isInteger(v) && Math.abs(v) <= 1e6,
  );
  let result: QuadraticResult;
  if (D > 0) {
    const sq = Math.sqrt(D);
    // Numerically stable form avoids cancellation when b² ≫ 4ac.
    const qv = -(b + Math.sign(b || 1) * sq) / 2;
    const r1 = qv / a;
    const r2 = c / qv;
    const roots = [tidy(r1), tidy(r2)].sort((x, y) => x - y);
    result = { discriminant: tidy(D), kind: "two real", roots, vertex };
  } else if (D === 0) {
    result = {
      discriminant: 0,
      kind: "one real",
      roots: [tidy(-b / (2 * a))],
      vertex,
    };
  } else {
    const re = tidy(-b / (2 * a));
    const im = tidy(Math.sqrt(-D) / (2 * Math.abs(a)));
    result = {
      discriminant: tidy(D),
      kind: "complex",
      roots: [],
      complex: { re, im },
      vertex,
    };
  }
  if (integers) {
    const [k, m] = simplifySqrt(Math.abs(D));
    const den = 2 * a;
    if (D === 0) result.exactRoots = [fracText(-b, den)];
    else if (m === 1 && D > 0) {
      result.exactRoots = [fracText(-b - k, den), fracText(-b + k, den)];
      if (a < 0) result.exactRoots.reverse();
    } else {
      // (−b ± k√m [i]) / 2a, reduced by the common factor.
      const g = gcd(gcd(b, k), den) || 1;
      const sign = den < 0 ? -1 : 1;
      const B = (-b / g) * sign;
      const K = k / g;
      const Dn = Math.abs(den / g);
      const surd = `${K === 1 ? "" : K}√${m}${D < 0 ? "i" : ""}`;
      const surdOnly = m === 1 && D < 0 ? `${K === 1 ? "" : K}i` : surd;
      const top =
        B === 0 ? `±${surdOnly}` : `${B} ± ${surdOnly}`.replace(/^-/, "−");
      result.exactRoots = [
        Dn === 1 ? top : B === 0 ? `${top}/${Dn}` : `(${top})/${Dn}`,
      ];
    }
  }
  if (result.kind !== "complex") {
    const fmtRoot = (r: number) => (r === 0 ? "x" : `(x ${signed(-r)})`);
    const lead = a === 1 ? "" : a === -1 ? "−" : formatDecimal(a);
    result.factored =
      result.kind === "one real"
        ? `${lead}${fmtRoot(result.roots[0])}²`
        : `${lead}${fmtRoot(result.roots[0])}${fmtRoot(result.roots[1])}`;
  }
  return result;
}

// ---- Linear equations ---------------------------------------------------------

/** a·x + b with exact rational coefficients. */
export interface Linear {
  a: Q;
  b: Q;
}

class LinearParser {
  private i = 0;
  constructor(private readonly s: string) {}

  parse(): Linear {
    const value = this.expression();
    const ch = this.s[this.i];
    if (ch !== undefined)
      throw new Error(
        /[a-z]/.test(ch)
          ? `Only the variable x is allowed (found "${ch}")`
          : ch === ")"
            ? "There is a closing bracket without an opening one"
            : `Unexpected "${ch}"`,
      );
    return value;
  }

  private peek() {
    return this.s[this.i];
  }

  private expression(): Linear {
    let left = this.term();
    while (this.peek() === "+" || this.peek() === "-") {
      const op = this.s[this.i++];
      const right = this.term();
      left =
        op === "+"
          ? { a: add(left.a, right.a), b: add(left.b, right.b) }
          : { a: sub(left.a, right.a), b: sub(left.b, right.b) };
    }
    return left;
  }

  private term(): Linear {
    let left = this.unary();
    for (;;) {
      const ch = this.peek();
      if (ch === "*" || ch === "/") {
        this.i++;
        const right = this.unary();
        left =
          ch === "*" ? multiplyLinear(left, right) : divideLinear(left, right);
      } else if (ch === "x" || ch === "(") {
        left = multiplyLinear(left, this.unary());
      } else return left;
    }
  }

  private unary(): Linear {
    if (this.peek() === "-") {
      this.i++;
      const v = this.unary();
      return { a: neg(v.a), b: neg(v.b) };
    }
    if (this.peek() === "+") {
      this.i++;
      return this.unary();
    }
    return this.power();
  }

  private power(): Linear {
    const base = this.primary();
    if (this.peek() !== "^") return base;
    this.i++;
    const exp = this.unary();
    if (!isZero(exp.a) || exp.b.d !== ONE)
      throw new Error("Exponents must be whole numbers");
    const k = Number(exp.b.n);
    if (!isZero(base.a)) {
      if (k === 1) return base;
      if (k === 0) return { a: Q0, b: Q1 };
      throw new Error(
        "x is raised to a power, so the equation is not linear. Use the quadratic equation or polynomial calculator.",
      );
    }
    if (Math.abs(k) > 30) throw new Error("Use exponents up to 30");
    let result = Q1;
    for (let j = 0; j < Math.abs(k); j++) result = mul(result, base.b);
    return { a: Q0, b: k < 0 ? div(Q1, result) : result };
  }

  private primary(): Linear {
    const ch = this.peek();
    if (ch === undefined) throw new Error("The equation is incomplete");
    if (ch === "x") {
      this.i++;
      return { a: Q1, b: Q0 };
    }
    if (ch === "(") {
      this.i++;
      const inner = this.expression();
      if (this.peek() !== ")") throw new Error("A closing bracket is missing");
      this.i++;
      return inner;
    }
    const match = /^(\d+\.?\d*|\.\d+)/.exec(this.s.slice(this.i));
    if (match) {
      this.i += match[0].length;
      return { a: Q0, b: fromNumber(Number(match[0])) };
    }
    throw new Error(
      /[a-z]/i.test(ch)
        ? `Only the variable x is allowed (found "${ch}")`
        : `Unexpected "${ch}"`,
    );
  }
}

function multiplyLinear(l: Linear, r: Linear): Linear {
  if (!isZero(l.a) && !isZero(r.a))
    throw new Error(
      "x is multiplied by x, which makes the equation quadratic. Use the quadratic equation calculator.",
    );
  return {
    a: add(mul(l.a, r.b), mul(r.a, l.b)),
    b: mul(l.b, r.b),
  };
}

function divideLinear(l: Linear, r: Linear): Linear {
  if (!isZero(r.a))
    throw new Error(
      "Dividing by an expression containing x is not supported (it is not a linear equation). Multiply both sides out first.",
    );
  if (isZero(r.b)) throw new Error("The equation divides by zero");
  return { a: div(l.a, r.b), b: div(l.b, r.b) };
}

export function parseLinear(text: string): Linear {
  const s = text
    .toLowerCase()
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/\s+/g, "");
  if (s.length === 0)
    throw new Error("Both sides of the equation need something");
  return new LinearParser(s).parse();
}

/** "3x + 5", "−x", "7", "0". */
export function formatLinear(l: Linear): string {
  const parts: string[] = [];
  if (!isZero(l.a)) {
    const abs = l.a.n < ZERO ? neg(l.a) : l.a;
    const c = formatQ(abs);
    const coef = c === "1" ? "" : c.includes("/") ? `(${c})` : c;
    parts.push(`${l.a.n < ZERO ? "−" : ""}${coef}x`);
  }
  if (!isZero(l.b) || parts.length === 0) {
    const neg_ = l.b.n < ZERO;
    const c = formatQ(neg_ ? neg(l.b) : l.b);
    if (parts.length === 0) parts.push(`${neg_ ? "−" : ""}${c}`);
    else parts.push(`${neg_ ? "−" : "+"} ${c}`);
  }
  return parts.join(" ");
}

export interface LinearSolution {
  kind: "unique" | "none" | "infinite";
  x?: Q;
  left: Linear;
  right: Linear;
  steps: string[];
}

export function solveLinearEquation(text: string): LinearSolution {
  if (text.length > 200) throw new Error("Use at most 200 characters");
  const sides = text.split("=");
  if (sides.length !== 2)
    throw new Error(
      'Write one equation with a single "=", for example 3x + 5 = 2x − 7',
    );
  const left = parseLinear(sides[0]);
  const right = parseLinear(sides[1]);
  const a = sub(left.a, right.a);
  const c = sub(right.b, left.b);
  const steps = [
    `Simplify each side: ${formatLinear(left)} = ${formatLinear(right)}`,
    `Move the x terms to the left and the numbers to the right: (${formatQ(left.a)} − ${formatQ(right.a)})x = ${formatQ(right.b)} − ${formatQ(left.b)}`.replace(
      /− −/g,
      "+ ",
    ),
    `Combine: ${formatLinear({ a, b: Q0 })} = ${formatQ(c)}`,
  ];
  if (isZero(a)) {
    if (isZero(c)) {
      steps.push(
        "The x terms cancel and 0 = 0 is always true, so every x is a solution",
      );
      return { kind: "infinite", left, right, steps };
    }
    steps.push(
      `The x terms cancel, leaving 0 = ${formatQ(c)}, which is false, so there is no solution`,
    );
    return { kind: "none", left, right, steps };
  }
  const x = div(c, a);
  const paren = (v: Q) =>
    v.d === ONE && v.n >= ZERO ? formatQ(v) : `(${formatQ(v)})`;
  steps.push(
    `Divide by ${formatQ(a)}: x = ${formatQ(c)} ÷ ${paren(a)} = ${formatQ(x)}`,
  );
  const check = add(mul(left.a, x), left.b);
  steps.push(
    `Check: the left side at x = ${formatQ(x)} is ${formatQ(check)}, and so is the right side`,
  );
  return { kind: "unique", x, left, right, steps };
}

// ---- Systems of linear equations -------------------------------------------

export interface SystemSolution {
  kind: "unique" | "none" | "infinite";
  /** Exact values for a unique solution. */
  values?: Q[];
  /** Parametric description for infinitely many solutions. */
  general?: string[];
  steps: string[];
  rref: Matrix;
}

/**
 * Solve A·v = b by Gauss–Jordan elimination on the augmented matrix
 * [A | b], with exact fractions. `rows` are [coefficients…, constant].
 */
export function solveSystem(
  rows: number[][],
  names = ["x", "y", "z"],
): SystemSolution {
  const n = rows[0].length - 1;
  const augmented: Matrix = rows.map((row) => row.map(fromNumber));
  const e = eliminate(augmented, true, n);
  const steps = [
    "Write the augmented matrix [A | b] and row-reduce it (Gauss–Jordan elimination):",
    ...e.steps,
  ];
  const inconsistent = e.matrix.some(
    (row) => row.slice(0, n).every(isZero) && !isZero(row[n]),
  );
  if (inconsistent) {
    const bad = e.matrix.find(
      (row) => row.slice(0, n).every(isZero) && !isZero(row[n]),
    )!;
    steps.push(
      `A row reduces to 0 = ${formatQ(bad[n])}, which is impossible, so the equations contradict each other`,
    );
    return { kind: "none", steps, rref: e.matrix };
  }
  if (e.pivots.length === n) {
    const values = names.slice(0, n).map((_, j) => {
      const row = e.matrix.find((r) => !isZero(r[j]))!;
      return row[n];
    });
    steps.push(
      `The left part is now the identity, so ${values.map((v, j) => `${names[j]} = ${formatQ(v)}`).join(", ")}`,
    );
    return { kind: "unique", values, steps, rref: e.matrix };
  }
  const free = names.slice(0, n).filter((_, j) => !e.pivots.includes(j));
  const params = ["t", "s", "u"];
  const paramOf = (j: number) => params[free.indexOf(names[j])];
  const general = names.slice(0, n).map((name, j) => {
    if (!e.pivots.includes(j)) return `${name} = ${paramOf(j)} (any value)`;
    const row = e.matrix[e.pivots.indexOf(j)];
    let text = formatQ(row[n]);
    let empty = isZero(row[n]);
    for (let k = 0; k < n; k++) {
      if (k === j || e.pivots.includes(k) || isZero(row[k])) continue;
      const coef = neg(row[k]);
      const negative = coef.n < ZERO;
      const absText = formatQ(negative ? neg(coef) : coef);
      const term = `${absText === "1" ? "" : absText}${paramOf(k)}`;
      text = empty
        ? `${negative ? "−" : ""}${term}`
        : `${text} ${negative ? "−" : "+"} ${term}`;
      empty = false;
    }
    return `${name} = ${text}`;
  });
  steps.push(
    `Only ${e.pivots.length} independent equation${e.pivots.length === 1 ? " remains" : "s remain"} for ${n} unknowns, so ${free.join(", ")} can take any value`,
  );
  return { kind: "infinite", general, steps, rref: e.matrix };
}

/** Determinant of a 2×2 or 3×3 coefficient matrix as a number (for Cramer's rule display). */
export function det(m: number[][]): number {
  if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}
