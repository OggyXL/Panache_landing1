/** Descriptive statistics, z-scores, correlation and linear regression. */

export const MAX_VALUES = 10_000;

/**
 * Parse numbers separated by commas, spaces, semicolons, tabs or new lines.
 * Thousands separators are not supported because commas separate values.
 */
export function parseData(text: string): {
  values: number[];
  invalid: string[];
} {
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  const values: number[] = [];
  const invalid: string[] = [];
  for (const token of tokens) {
    if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(token))
      values.push(Number(token));
    else invalid.push(token);
  }
  return { values, invalid };
}

export function validateData(text: string, minCount = 1): number[] {
  const { values, invalid } = parseData(text);
  if (invalid.length)
    throw new Error(
      `Not a number: ${invalid
        .slice(0, 3)
        .map((t) => `"${t}"`)
        .join(", ")}${invalid.length > 3 ? "…" : ""}`,
    );
  if (values.length < minCount)
    throw new Error(
      minCount === 1
        ? "Enter at least one number"
        : `Enter at least ${minCount} numbers`,
    );
  if (values.length > MAX_VALUES)
    throw new Error(
      `Enter at most ${MAX_VALUES.toLocaleString("en-IN")} numbers`,
    );
  return values;
}

const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);

/** Neumaier-compensated sum for accuracy with many values. */
export function sum(xs: number[]): number {
  let s = 0;
  let c = 0;
  for (const x of xs) {
    const t = s + x;
    c += Math.abs(s) >= Math.abs(x) ? s - t + x : x - t + s;
    s = t;
  }
  return s + c;
}

export const mean = (xs: number[]) => sum(xs) / xs.length;

export function median(xs: number[]): number {
  const s = sorted(xs);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function frequencies(xs: number[]) {
  const counts = new Map<number, number>();
  for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
}

/** All values with the highest frequency; empty if every value occurs once. */
export function modes(xs: number[]): { values: number[]; count: number } {
  const freq = frequencies(xs);
  const top = freq[0][1];
  if (top === 1 && xs.length > 1) return { values: [], count: 1 };
  return {
    values: freq
      .filter(([, n]) => n === top)
      .map(([v]) => v)
      .sort((a, b) => a - b),
    count: top,
  };
}

export function variance(xs: number[], sample: boolean): number {
  if (sample && xs.length < 2)
    throw new Error("Sample variance needs at least 2 values");
  const m = mean(xs);
  return sum(xs.map((x) => (x - m) ** 2)) / (xs.length - (sample ? 1 : 0));
}

export const standardDeviation = (xs: number[], sample: boolean) =>
  Math.sqrt(variance(xs, sample));

/** Percentile by linear interpolation between closest ranks (Excel PERCENTILE.INC, R type 7). */
export function percentile(xs: number[], p: number): number {
  if (p < 0 || p > 100) throw new Error("Percentile must be between 0 and 100");
  const s = sorted(xs);
  const h = (s.length - 1) * (p / 100);
  const lo = Math.floor(h);
  const hi = Math.ceil(h);
  return s[lo] + (h - lo) * (s[hi] - s[lo]);
}

/** Percentile rank of a value: % of values below it, counting ties as half. */
export function percentileRank(xs: number[], value: number): number {
  const below = xs.filter((x) => x < value).length;
  const equal = xs.filter((x) => x === value).length;
  return ((below + 0.5 * equal) / xs.length) * 100;
}

export type QuartileMethod = "inclusive" | "exclusive";

/**
 * Quartiles. "inclusive" interpolates like Excel QUARTILE.INC; "exclusive"
 * takes the medians of the lower and upper halves, leaving out the median
 * when the count is odd (the method taught in most schools, Tukey-style).
 */
export function quartiles(xs: number[], method: QuartileMethod) {
  const s = sorted(xs);
  let q1: number;
  let q3: number;
  if (method === "inclusive") {
    q1 = percentile(s, 25);
    q3 = percentile(s, 75);
  } else {
    if (s.length < 2) {
      q1 = q3 = s[0];
    } else {
      const half = Math.floor(s.length / 2);
      q1 = median(s.slice(0, half));
      q3 = median(s.slice(s.length % 2 ? half + 1 : half));
    }
  }
  const q2 = median(s);
  const iqr = q3 - q1;
  return {
    q1,
    q2,
    q3,
    iqr,
    lowerFence: q1 - 1.5 * iqr,
    upperFence: q3 + 1.5 * iqr,
    outliers: s.filter((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr),
  };
}

export function summary(xs: number[], sample: boolean) {
  const s = sorted(xs);
  const n = xs.length;
  const canVary = !sample || n >= 2;
  return {
    count: n,
    sum: sum(xs),
    mean: mean(xs),
    median: median(xs),
    modes: modes(xs),
    min: s[0],
    max: s[n - 1],
    range: s[n - 1] - s[0],
    variance: canVary ? variance(xs, sample) : undefined,
    sd: canVary ? standardDeviation(xs, sample) : undefined,
    sorted: s,
  };
}

// ---- Normal distribution ----------------------------------------------------

/**
 * Error function: Maclaurin series for |x| < 2.5 and a continued fraction
 * for erfc beyond that (accurate to about 1e-14).
 */
export function erf(x: number): number {
  const ax = Math.abs(x);
  if (ax < 2.5) {
    // Maclaurin series: erf(x) = 2/√π Σ (−1)^n x^(2n+1) / (n! (2n+1))
    let term = ax;
    let total = ax;
    for (let n = 1; n < 100; n++) {
      term *= (-ax * ax) / n;
      const add = term / (2 * n + 1);
      total += add;
      if (Math.abs(add) < 1e-17 * Math.abs(total)) break;
    }
    return Math.sign(x) * (2 / Math.sqrt(Math.PI)) * total;
  }
  // Continued fraction for erfc (Lentz), accurate for x ≥ 2.5.
  let f = ax;
  let C = ax;
  let D = 0;
  for (let i = 1; i < 300; i++) {
    const a = i / 2;
    D = ax + a * D;
    D = D === 0 ? 1e-300 : 1 / D;
    C = ax + a / C;
    const delta = C * D;
    f *= delta;
    if (Math.abs(delta - 1) < 1e-16) break;
  }
  const erfc = Math.exp(-ax * ax) / Math.sqrt(Math.PI) / f;
  return Math.sign(x) * (1 - erfc);
}

/** Standard normal cumulative probability P(Z ≤ z). */
export const normalCdf = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));

export function zScore(x: number, mu: number, sigma: number) {
  if (!(sigma > 0))
    throw new Error("Standard deviation must be greater than 0");
  const z = (x - mu) / sigma;
  const below = normalCdf(z);
  return { z, below, above: 1 - below, between: Math.abs(2 * below - 1) };
}

// ---- Paired data -------------------------------------------------------------

export function pairs(xText: string, yText: string) {
  const xs = validateData(xText, 2);
  const ys = validateData(yText, 2);
  if (xs.length !== ys.length)
    throw new Error(
      `X has ${xs.length} values but Y has ${ys.length}; they must be paired one to one`,
    );
  return { xs, ys };
}

export function linearRegression(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = mean(xs);
  const my = mean(ys);
  const sxx = sum(xs.map((x) => (x - mx) ** 2));
  const syy = sum(ys.map((y) => (y - my) ** 2));
  const sxy = sum(xs.map((x, i) => (x - mx) * (ys[i] - my)));
  if (sxx === 0)
    throw new Error("All X values are the same, so no line can be fitted");
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const r = syy === 0 ? undefined : sxy / Math.sqrt(sxx * syy);
  const residualSS = sum(
    xs.map((x, i) => (ys[i] - (intercept + slope * x)) ** 2),
  );
  return {
    n,
    slope,
    intercept,
    r,
    r2: syy === 0 ? 1 : 1 - residualSS / syy,
    standardError: n > 2 ? Math.sqrt(residualSS / (n - 2)) : undefined,
    predict: (x: number) => intercept + slope * x,
  };
}

export function pearson(xs: number[], ys: number[]) {
  const mx = mean(xs);
  const my = mean(ys);
  const sxx = sum(xs.map((x) => (x - mx) ** 2));
  const syy = sum(ys.map((y) => (y - my) ** 2));
  if (sxx === 0 || syy === 0)
    throw new Error(
      "Correlation is undefined when all X or all Y values are equal",
    );
  const sxy = sum(xs.map((x, i) => (x - mx) * (ys[i] - my)));
  return Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
}

export function describeCorrelation(r: number): string {
  const a = Math.abs(r);
  const strength =
    a >= 0.9
      ? "Very strong"
      : a >= 0.7
        ? "Strong"
        : a >= 0.5
          ? "Moderate"
          : a >= 0.3
            ? "Weak"
            : "Very weak or none";
  if (a < 0.3) return strength;
  return `${strength} ${r > 0 ? "positive" : "negative"}`;
}
