/**
 * Matrices of exact rationals: parsing, arithmetic, determinant, inverse,
 * rank and reduced row echelon form. Sizes are capped at MAX_SIZE.
 */
import {
  Q0,
  Q1,
  add,
  div,
  formatQ,
  isZero,
  mul,
  neg,
  parseQ,
  sub,
  type Q,
} from "./rational";

export type Matrix = Q[][];

export const MAX_SIZE = 6;
/** Row-operation steps are listed up to this many. */
const MAX_STEPS = 40;

/**
 * Parse rows on separate lines, values separated by spaces, commas or
 * semicolons. Square brackets are ignored, so "[1, 2]\n[3, 4]" works.
 * Values may be integers, decimals or fractions such as 3/4.
 */
export function parseMatrix(text: string, maxSize = MAX_SIZE): Matrix {
  const lines = text
    .replace(/[[\]]/g, " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error("Enter at least one row");
  if (lines.length > maxSize)
    throw new Error(`Use at most ${maxSize} rows (found ${lines.length})`);
  const rows = lines.map((line, i) => {
    const cells = line.split(/[\s,;]+/).filter((c) => c.length > 0);
    if (cells.length > maxSize)
      throw new Error(`Row ${i + 1} has more than ${maxSize} values`);
    return cells.map((cell) => {
      const value = parseQ(cell);
      if (!value)
        throw new Error(
          `Row ${i + 1}: "${cell}" is not a number (use values like 2, -1.5 or 3/4)`,
        );
      return value;
    });
  });
  const width = rows[0].length;
  rows.forEach((row, i) => {
    if (row.length !== width)
      throw new Error(
        `Row ${i + 1} has ${row.length} values but row 1 has ${width}. Every row needs the same number of values.`,
      );
  });
  return rows;
}

export const size = (m: Matrix) => `${m.length}×${m[0]?.length ?? 0}`;
const isSquare = (m: Matrix) => m.length === m[0].length;
const clone = (m: Matrix): Matrix => m.map((row) => [...row]);

export function addMatrices(a: Matrix, b: Matrix, subtract = false): Matrix {
  if (a.length !== b.length || a[0].length !== b[0].length)
    throw new Error(
      `To ${subtract ? "subtract" : "add"} matrices they must be the same size (A is ${size(a)}, B is ${size(b)})`,
    );
  return a.map((row, i) =>
    row.map((x, j) => (subtract ? sub(x, b[i][j]) : add(x, b[i][j]))),
  );
}

export function multiplyMatrices(a: Matrix, b: Matrix): Matrix {
  if (a[0].length !== b.length)
    throw new Error(
      `A × B needs the number of columns of A (${a[0].length}) to equal the number of rows of B (${b.length})`,
    );
  return a.map((row) =>
    b[0].map((_, j) =>
      row.reduce((sum, x, k) => add(sum, mul(x, b[k][j])), Q0),
    ),
  );
}

export const transpose = (m: Matrix): Matrix =>
  m[0].map((_, j) => m.map((row) => row[j]));

export const scale = (m: Matrix, k: Q): Matrix =>
  m.map((row) => row.map((x) => mul(x, k)));

export interface Elimination {
  /** Reduced (or plain) row echelon form. */
  matrix: Matrix;
  /** Columns that hold a pivot. */
  pivots: number[];
  /** Product of the row-swap signs and pivots (the determinant for square input). */
  det: Q;
  /** Human-readable row operations, capped. */
  steps: string[];
  /** Number of row swaps made. */
  swaps: number;
}

/** "3 × " or "" for 1, used in row-operation text. */
const times = (x: Q) => (x.n === x.d ? "" : `${fq(x)} × `);

const fq = (x: Q) => (x.d === BigInt(1) ? formatQ(x) : `(${formatQ(x)})`);

/**
 * Gauss–Jordan elimination with exact arithmetic. With `reduced` false it
 * stops at row echelon form (enough for the determinant and rank).
 * `columns` limits pivot search, e.g. to the coefficient part of an
 * augmented matrix.
 */
export function eliminate(
  input: Matrix,
  reduced = true,
  columns = input[0].length,
): Elimination {
  const m = clone(input);
  const rows = m.length;
  const pivots: number[] = [];
  const steps: string[] = [];
  let det = Q1;
  let r = 0;
  let swaps = 0;
  const log = (s: string) => {
    if (steps.length < MAX_STEPS) steps.push(s);
    else if (steps.length === MAX_STEPS) steps.push("… (more row operations)");
  };
  for (let c = 0; c < columns && r < rows; c++) {
    let p = r;
    while (p < rows && isZero(m[p][c])) p++;
    if (p === rows) {
      det = Q0;
      continue;
    }
    if (p !== r) {
      [m[p], m[r]] = [m[r], m[p]];
      det = neg(det);
      swaps++;
      log(`Swap R${r + 1} and R${p + 1} (the determinant changes sign)`);
    }
    const pivot = m[r][c];
    det = mul(det, pivot);
    if (reduced && !(pivot.n === pivot.d)) {
      m[r] = m[r].map((x) => div(x, pivot));
      log(`R${r + 1} → R${r + 1} ÷ ${fq(pivot)}`);
    }
    for (let i = 0; i < rows; i++) {
      if (i === r || isZero(m[i][c])) continue;
      if (!reduced && i < r) continue;
      const factor = div(m[i][c], m[r][c]);
      m[i] = m[i].map((x, j) => sub(x, mul(factor, m[r][j])));
      const negative = factor.n < BigInt(0);
      log(
        `R${i + 1} → R${i + 1} ${negative ? "+" : "−"} ${times(negative ? neg(factor) : factor)}R${r + 1}`,
      );
    }
    pivots.push(c);
    r++;
  }
  if (r < rows && columns === input[0].length) det = Q0;
  return { matrix: m, pivots, det, steps, swaps };
}

export function determinant(m: Matrix): { value: Q; steps: string[] } {
  if (!isSquare(m))
    throw new Error(
      `The determinant needs a square matrix (this one is ${size(m)})`,
    );
  const n = m.length;
  if (n === 1) return { value: m[0][0], steps: [`det = ${formatQ(m[0][0])}`] };
  if (n === 2) {
    const [[a, b], [c, d]] = m;
    const value = sub(mul(a, d), mul(b, c));
    return {
      value,
      steps: [
        `det = ad − bc = ${fq(a)} × ${fq(d)} − ${fq(b)} × ${fq(c)} = ${formatQ(value)}`,
      ],
    };
  }
  const e = eliminate(m, false);
  const steps = [
    "Reduce to upper triangular form with row operations:",
    ...e.steps,
  ];
  if (e.pivots.length < n) {
    steps.push(
      "A column has no pivot, so the rows are linearly dependent and det = 0",
    );
    return { value: Q0, steps };
  }
  const diag = e.matrix.map((row, i) => fq(row[i]));
  const sign = e.swaps % 2 === 1 ? "−" : "";
  steps.push(
    `det = ${e.swaps ? `(−1)^${e.swaps} × ` : ""}product of the diagonal = ${sign}${diag.join(" × ")} = ${formatQ(e.det)}`,
  );
  return { value: e.det, steps };
}

export function inverse(m: Matrix): { value: Matrix; det: Q; steps: string[] } {
  if (!isSquare(m))
    throw new Error(
      `Only square matrices have an inverse (this one is ${size(m)})`,
    );
  const n = m.length;
  const augmented = m.map((row, i) => [
    ...row,
    ...row.map((_, j) => (i === j ? Q1 : Q0)),
  ]);
  const e = eliminate(augmented, true, n);
  if (e.pivots.length < n)
    throw new Error(
      "This matrix is singular (its determinant is 0), so it has no inverse. Its rows are linearly dependent.",
    );
  return {
    value: e.matrix.map((row) => row.slice(n)),
    det: e.det,
    steps: [
      "Write [A | I] and row-reduce until the left half becomes I:",
      ...e.steps,
      "The right half is now A⁻¹",
    ],
  };
}

export function rank(m: Matrix): { value: number; steps: string[] } {
  const e = eliminate(m, false);
  return {
    value: e.pivots.length,
    steps: [
      "Reduce to row echelon form:",
      ...e.steps,
      `Non-zero rows (pivots) remaining: ${e.pivots.length}`,
    ],
  };
}

export const formatRow = (row: Q[], show: (x: Q) => string = formatQ) =>
  row.map(show);
