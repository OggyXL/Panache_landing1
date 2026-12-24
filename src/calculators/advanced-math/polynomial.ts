/**
 * Polynomials in x with real coefficients, stored lowest power first:
 * [1, -2, 0, 3] is 3x³ − 2x + 1. Includes a small hand-written parser,
 * arithmetic, long division, Horner evaluation and a numeric real-root
 * finder.
 */
import { cleanFloat } from "@/lib/expression";
import type { Complex } from "./complex";
import { formatDecimal } from "./rational";

export type Poly = number[];

/** Highest power accepted in typed polynomials. */
export const MAX_DEGREE = 20;
/** Highest degree for root finding. */
export const MAX_ROOT_DEGREE = 6;

const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
};

const COEFFICIENT = /^(\d+\.?\d*|\.\d+)(?:\/(\d+\.?\d*|\.\d+))?/;

/** Drop trailing zero coefficients (keeps at least one entry). */
export function trim(p: Poly): Poly {
  const out = p.map((c) => cleanFloat(c));
  while (out.length > 1 && out[out.length - 1] === 0) out.pop();
  return out.length ? out : [0];
}

export const degree = (p: Poly) => {
  const t = trim(p);
  return t.length === 1 && t[0] === 0 ? -Infinity : t.length - 1;
};

/**
 * Parse "3x^3 - 2x + 1", "x² − 4", "-x + 0.5", "1/2x^2 + 3" or "2*x^2".
 * Like terms are combined. Only the variable x is allowed.
 */
export function parsePolynomial(text: string): Poly {
  const s = text
    .replace(/[−–]/g, "-")
    .replace(/\*\*/g, "^")
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,
      (m) => `^${[...m].map((ch) => SUPERSCRIPTS[ch]).join("")}`,
    )
    .replace(/\s+/g, "")
    .replace(/\*/g, "")
    .toLowerCase();
  if (s.length === 0)
    throw new Error("Enter a polynomial such as 3x^2 - 2x + 1");
  if (s.length > 300) throw new Error("That polynomial is too long");
  const coeffs: number[] = [];
  let i = 0;
  let first = true;
  while (i < s.length) {
    let sign = 1;
    if (s[i] === "+" || s[i] === "-") {
      sign = s[i] === "-" ? -1 : 1;
      i++;
    } else if (!first) {
      throw new Error(`Unexpected "${s[i]}" in the polynomial`);
    }
    first = false;
    let coef = 1;
    let hasCoef = false;
    const match = COEFFICIENT.exec(s.slice(i));
    if (match) {
      coef = Number(match[1]) / (match[2] ? Number(match[2]) : 1);
      if (!Number.isFinite(coef))
        throw new Error(`"${match[0]}" is not a valid coefficient`);
      hasCoef = true;
      i += match[0].length;
    }
    let power = 0;
    if (s[i] === "x") {
      i++;
      power = 1;
      if (s[i] === "^") {
        i++;
        const exp = /^\d+/.exec(s.slice(i));
        if (!exp)
          throw new Error(
            "Powers of x must be whole numbers ≥ 0, e.g. x^3 (no negative or fractional powers)",
          );
        power = Number(exp[0]);
        i += exp[0].length;
      }
    } else if (!hasCoef) {
      throw new Error(
        s[i] === undefined
          ? "The polynomial ends with a sign; add a term after it"
          : `Unexpected "${s[i]}". Use x as the variable, e.g. 3x^2 - 2x + 1`,
      );
    } else if (s[i] === "^") {
      throw new Error("Write powers on x only, e.g. 2x^3 (not 2^3)");
    }
    if (power > MAX_DEGREE) throw new Error(`Use powers up to x^${MAX_DEGREE}`);
    while (coeffs.length <= power) coeffs.push(0);
    coeffs[power] += sign * coef;
  }
  return trim(coeffs);
}

/** Readable form: "3x^3 − 2x + 1". */
export function formatPolynomial(p: Poly, variable = "x"): string {
  const t = trim(p);
  const parts: string[] = [];
  for (let k = t.length - 1; k >= 0; k--) {
    const c = t[k];
    if (c === 0) continue;
    const abs = Math.abs(c);
    const coef = abs === 1 && k > 0 ? "" : formatDecimal(abs);
    const pow = k === 0 ? "" : k === 1 ? variable : `${variable}^${k}`;
    const term = `${coef}${pow}`;
    if (parts.length === 0) parts.push(c < 0 ? `−${term}` : term);
    else parts.push(c < 0 ? `− ${term}` : `+ ${term}`);
  }
  return parts.length ? parts.join(" ") : "0";
}

export function addPoly(a: Poly, b: Poly, subtract = false): Poly {
  const out = new Array(Math.max(a.length, b.length)).fill(0);
  a.forEach((c, k) => (out[k] += c));
  b.forEach((c, k) => (out[k] += subtract ? -c : c));
  return trim(out);
}

export function multiplyPoly(a: Poly, b: Poly): Poly {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return trim(out);
}

export function derivativePoly(p: Poly): Poly {
  return trim(p.slice(1).map((c, k) => c * (k + 1)));
}

/** Horner's method. */
export function evaluatePoly(p: Poly, x: number): number {
  let result = 0;
  for (let k = p.length - 1; k >= 0; k--) result = result * x + p[k];
  return result;
}

/** Horner's method with the intermediate values, for steps. */
export function hornerSteps(p: Poly, x: number): string[] {
  const t = trim(p);
  const steps: string[] = [];
  let acc = t[t.length - 1];
  steps.push(`Start with the leading coefficient: ${formatDecimal(acc)}`);
  for (let k = t.length - 2; k >= 0; k--) {
    const next = acc * x + t[k];
    steps.push(
      `${formatDecimal(acc)} × ${x < 0 ? `(${formatDecimal(x)})` : formatDecimal(x)} ${t[k] < 0 ? "−" : "+"} ${formatDecimal(Math.abs(t[k]))} = ${formatDecimal(cleanFloat(next))}`,
    );
    acc = next;
  }
  return steps;
}

/** Polynomial long division: a = q·b + r with deg r < deg b. */
export function dividePoly(
  a: Poly,
  b: Poly,
): { quotient: Poly; remainder: Poly; steps: string[] } {
  const divisor = trim(b);
  if (degree(divisor) === -Infinity) throw new Error("Cannot divide by zero");
  let rem = trim(a);
  const db = divisor.length - 1;
  const lead = divisor[db];
  const quotient = new Array(Math.max(rem.length - db, 1)).fill(0);
  const steps: string[] = [];
  let guard = 0;
  while (degree(rem) >= db && guard++ <= MAX_DEGREE * 2) {
    const k = rem.length - 1 - db;
    const c = rem[rem.length - 1] / lead;
    quotient[k] = c;
    const term: Poly = new Array(k + 1).fill(0);
    term[k] = c;
    steps.push(
      `Divide the leading term: ${formatPolynomial([...new Array(rem.length - 1).fill(0), rem[rem.length - 1]])} ÷ ${formatPolynomial([...new Array(db).fill(0), lead])} = ${formatPolynomial(term)}; subtract ${formatPolynomial(term)} × (${formatPolynomial(divisor)})`,
    );
    const next = addPoly(rem, multiplyPoly(term, divisor), true);
    // Force the cancelled leading term to exactly zero.
    next.length = Math.min(next.length, rem.length - 1);
    rem = trim(next.length ? next : [0]);
  }
  return { quotient: trim(quotient), remainder: rem, steps };
}

/** Sum of |a_k| |x|^k, the scale used to judge "p(x) ≈ 0". */
function scaleAt(p: Poly, x: number): number {
  let s = 0;
  for (let k = p.length - 1; k >= 0; k--) s = s * Math.abs(x) + Math.abs(p[k]);
  return s;
}

function bisect(p: Poly, lo: number, hi: number): number {
  let flo = evaluatePoly(p, lo);
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (mid === lo || mid === hi) break;
    const fm = evaluatePoly(p, mid);
    if (fm === 0) return mid;
    if (Math.sign(fm) === Math.sign(flo)) {
      lo = mid;
      flo = fm;
    } else hi = mid;
  }
  return (lo + hi) / 2;
}

function snap(x: number): number {
  const r = Math.round(x);
  if (Math.abs(x - r) < 1e-9 * Math.max(1, Math.abs(x))) return r === 0 ? 0 : r;
  return cleanFloat(x, 12);
}

/**
 * Real roots, sorted and without repeats. Works recursively: the roots of
 * p′ split the line into intervals where p is monotonic, so each interval
 * holds at most one root, found by bisection. Repeated roots (where p
 * touches zero) are caught at the critical points.
 */
export function realRoots(p: Poly, depth = 0): number[] {
  const t = trim(p);
  const n = t.length - 1;
  if (n < 1 || depth > MAX_DEGREE) return [];
  if (n === 1) return [snap(-t[0] / t[1])];
  const bound = 1 + Math.max(...t.slice(0, n).map((c) => Math.abs(c / t[n])));
  const critical = realRoots(derivativePoly(t), depth + 1).filter(
    (c) => Math.abs(c) < bound,
  );
  const points = [-bound, ...critical, bound];
  const roots: number[] = [];
  const isZeroAt = (x: number) =>
    Math.abs(evaluatePoly(t, x)) <= 1e-9 * Math.max(scaleAt(t, x), 1e-300);
  for (const c of critical) if (isZeroAt(c)) roots.push(c);
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const fa = evaluatePoly(t, a);
    const fb = evaluatePoly(t, b);
    if (isZeroAt(a) || isZeroAt(b)) continue;
    if (Math.sign(fa) !== Math.sign(fb)) roots.push(bisect(t, a, b));
  }
  const sorted = roots.map(snap).sort((a, b) => a - b);
  return sorted.filter(
    (x, i) =>
      i === 0 || Math.abs(x - sorted[i - 1]) > 1e-7 * Math.max(1, Math.abs(x)),
  );
}

/**
 * All complex roots by the Durand–Kerner method (bounded iterations).
 * Used to show the non-real roots alongside the real ones.
 */
export function allRoots(p: Poly): Complex[] {
  const t = trim(p);
  const n = t.length - 1;
  if (n < 1) return [];
  const monic = t.map((c) => c / t[n]);
  const bound = 1 + Math.max(...monic.slice(0, n).map(Math.abs));
  let z: Complex[] = Array.from({ length: n }, (_, k) => {
    const angle = (2 * Math.PI * k) / n + 0.4;
    return { re: bound * Math.cos(angle), im: bound * Math.sin(angle) };
  });
  const evalC = (x: Complex): Complex => {
    let re = 0;
    let im = 0;
    for (let k = n; k >= 0; k--) {
      const r = re * x.re - im * x.im + monic[k];
      im = re * x.im + im * x.re;
      re = r;
    }
    return { re, im };
  };
  for (let iter = 0; iter < 2000; iter++) {
    let change = 0;
    z = z.map((zi, i) => {
      let dre = 1;
      let dim = 0;
      z.forEach((zj, j) => {
        if (i === j) return;
        const ar = zi.re - zj.re;
        const ai = zi.im - zj.im;
        const r = dre * ar - dim * ai;
        dim = dre * ai + dim * ar;
        dre = r;
      });
      const num = evalC(zi);
      const d = dre * dre + dim * dim || 1e-300;
      const qre = (num.re * dre + num.im * dim) / d;
      const qim = (num.im * dre - num.re * dim) / d;
      change = Math.max(change, Math.hypot(qre, qim));
      return { re: zi.re - qre, im: zi.im - qim };
    });
    if (change < 1e-15 * bound) break;
  }
  return z;
}

/** Non-real roots as conjugate pairs (only the one with im > 0 of each). */
export function complexRoots(p: Poly): Complex[] {
  return allRoots(p)
    .filter((z) => z.im > 1e-6 * Math.max(1, Math.hypot(z.re, z.im)))
    .map((z) => ({ re: snap(z.re), im: snap(z.im) }))
    .sort((a, b) => a.re - b.re || a.im - b.im);
}
