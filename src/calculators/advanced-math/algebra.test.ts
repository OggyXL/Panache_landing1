import { describe, expect, it } from "vitest";
import {
  cDiv,
  cMul,
  cPow,
  cSqrt,
  arg,
  formatComplex,
  modulus,
  parseComplex,
} from "./complex";
import {
  addMatrices,
  determinant,
  inverse,
  multiplyMatrices,
  parseMatrix,
  rank,
  transpose,
  type Matrix,
} from "./matrix";
import {
  addPoly,
  complexRoots,
  derivativePoly,
  dividePoly,
  evaluatePoly,
  formatPolynomial,
  multiplyPoly,
  parsePolynomial,
  realRoots,
} from "./polynomial";
import {
  add,
  formatDecimal,
  formatQ,
  fromNumber,
  parseQ,
  q,
  toNumber,
} from "./rational";

const show = (m: Matrix) => m.map((row) => row.map(formatQ));

describe("rationals", () => {
  it("parses decimals, fractions and exponents exactly", () => {
    expect(formatQ(parseQ("0.1")!)).toBe("1/10");
    expect(formatQ(parseQ("3/4")!)).toBe("3/4");
    expect(formatQ(parseQ("-1.5/2")!)).toBe("−3/4");
    expect(formatQ(parseQ("1e-3")!)).toBe("1/1000");
    expect(formatQ(parseQ("6/3")!)).toBe("2");
    expect(parseQ("abc")).toBeNull();
    expect(parseQ("1/0")).toBeNull();
    expect(parseQ("")).toBeNull();
  });

  it("does exact arithmetic", () => {
    expect(formatQ(add(q(1, 3), q(1, 6)))).toBe("1/2");
    expect(formatQ(fromNumber(0.1))).toBe("1/10");
    expect(formatQ(fromNumber(1e-7))).toBe("1/10000000");
    expect(toNumber(q(1, 3))).toBeCloseTo(1 / 3, 15);
    const huge = q(
      BigInt(10) ** BigInt(400) + BigInt(1),
      BigInt(10) ** BigInt(399),
    );
    expect(toNumber(huge)).toBeCloseTo(10, 12);
  });

  it("formats decimals for display", () => {
    expect(formatDecimal(1234567.5)).toBe("1234567.5");
    expect(formatDecimal(1234567.5, true)).toBe("12,34,567.5");
    expect(formatDecimal(-0.25)).toBe("−0.25");
    expect(formatDecimal(1e20)).toBe("1 × 10^20");
    expect(formatDecimal(1 / 3)).toBe("0.3333333333");
  });
});

describe("matrices", () => {
  it("parses rows on lines with spaces, commas or brackets", () => {
    expect(show(parseMatrix("1 2\n3 4"))).toEqual([
      ["1", "2"],
      ["3", "4"],
    ]);
    expect(show(parseMatrix("[1, 1/2]\n[0.5; -3]"))).toEqual([
      ["1", "1/2"],
      ["1/2", "−3"],
    ]);
  });

  it("rejects bad matrices", () => {
    expect(() => parseMatrix("1 2\n3")).toThrow(/same number/);
    expect(() => parseMatrix("1 x")).toThrow(/not a number/);
    expect(() => parseMatrix("")).toThrow();
    expect(() => parseMatrix("1\n2\n3\n4\n5\n6\n7")).toThrow(/at most 6/);
    expect(() => parseMatrix("1 2 3 4 5 6 7")).toThrow(/more than 6/);
  });

  it("computes determinants", () => {
    expect(formatQ(determinant(parseMatrix("1 2\n3 4")).value)).toBe("−2");
    expect(formatQ(determinant(parseMatrix("1 2 3\n0 1 4\n5 6 0")).value)).toBe(
      "1",
    );
    expect(formatQ(determinant(parseMatrix("0 1\n1 0")).value)).toBe("−1");
    expect(
      formatQ(
        determinant(parseMatrix("2 0 0 0\n0 3 0 0\n0 0 4 0\n0 0 0 5")).value,
      ),
    ).toBe("120");
    // 0.1×0.4 − 0.2×0.3 = −0.02 = −1/50, exactly
    expect(formatQ(determinant(parseMatrix("0.1 0.2\n0.3 0.4")).value)).toBe(
      "−1/50",
    );
    // Row swap needed: det of [[0,2,1],[1,1,1],[2,1,0]] = 0(0−1) − 2(0−2) + 1(1−2) = 3
    expect(formatQ(determinant(parseMatrix("0 2 1\n1 1 1\n2 1 0")).value)).toBe(
      "3",
    );
    expect(formatQ(determinant(parseMatrix("1 2 3\n2 4 6\n1 0 1")).value)).toBe(
      "0",
    );
    expect(() => determinant(parseMatrix("1 2 3\n4 5 6"))).toThrow(/square/);
  });

  it("inverts matrices exactly", () => {
    expect(show(inverse(parseMatrix("4 7\n2 6")).value)).toEqual([
      ["3/5", "−7/10"],
      ["−1/5", "2/5"],
    ]);
    expect(show(inverse(parseMatrix("1 2 3\n0 1 4\n5 6 0")).value)).toEqual([
      ["−24", "18", "5"],
      ["20", "−15", "−4"],
      ["−5", "4", "1"],
    ]);
    expect(() => inverse(parseMatrix("1 2\n2 4"))).toThrow(/singular/);
  });

  it("finds the rank", () => {
    expect(rank(parseMatrix("1 2 3\n2 4 6\n1 0 1")).value).toBe(2);
    expect(rank(parseMatrix("0 0\n0 0")).value).toBe(0);
    expect(rank(parseMatrix("1 2 3\n4 5 6")).value).toBe(2);
  });

  it("adds, multiplies and transposes", () => {
    const A = parseMatrix("1 2 3\n4 5 6");
    const B = parseMatrix("7 8\n9 10\n11 12");
    expect(show(multiplyMatrices(A, B))).toEqual([
      ["58", "64"],
      ["139", "154"],
    ]);
    expect(show(transpose(A))).toEqual([
      ["1", "4"],
      ["2", "5"],
      ["3", "6"],
    ]);
    expect(show(addMatrices(A, A, true))).toEqual([
      ["0", "0", "0"],
      ["0", "0", "0"],
    ]);
    expect(() => multiplyMatrices(A, A)).toThrow(/columns/);
    expect(() => addMatrices(A, B)).toThrow(/same size/);
  });
});

describe("complex numbers", () => {
  it("parses many forms", () => {
    expect(parseComplex("3+4i")).toEqual({ re: 3, im: 4 });
    expect(parseComplex("-2i")).toEqual({ re: 0, im: -2 });
    expect(parseComplex("i")).toEqual({ re: 0, im: 1 });
    expect(parseComplex("-i")).toEqual({ re: 0, im: -1 });
    expect(parseComplex("4")).toEqual({ re: 4, im: 0 });
    expect(parseComplex("2.5 − 1.5i")).toEqual({ re: 2.5, im: -1.5 });
    expect(parseComplex("4i + 3")).toEqual({ re: 3, im: 4 });
    expect(parseComplex("3 + 4j")).toEqual({ re: 3, im: 4 });
    expect(parseComplex("1e3+2i")).toEqual({ re: 1000, im: 2 });
  });

  it("rejects invalid text", () => {
    for (const bad of ["", "3+", "abc", "3++4i", "3 4i"])
      expect(() => parseComplex(bad)).toThrow();
  });

  it("does arithmetic", () => {
    // (3 + 4i)(1 − 2i) = 3 − 6i + 4i − 8i² = 11 − 2i
    expect(cMul({ re: 3, im: 4 }, { re: 1, im: -2 })).toEqual({
      re: 11,
      im: -2,
    });
    // (3 + 4i)/(1 − 2i) = −1 + 2i, since (−1 + 2i)(1 − 2i) = 3 + 4i
    expect(cDiv({ re: 3, im: 4 }, { re: 1, im: -2 })).toEqual({
      re: -1,
      im: 2,
    });
    expect(() => cDiv({ re: 1, im: 0 }, { re: 0, im: 0 })).toThrow();
    expect(modulus({ re: 3, im: 4 })).toBe(5);
    expect(arg({ re: 0, im: -2 })).toBeCloseTo(-Math.PI / 2, 15);
  });

  it("raises to powers", () => {
    expect(cPow({ re: 1, im: 1 }, 8)).toEqual({ re: 16, im: 0 });
    expect(cPow({ re: 0, im: 1 }, 2)).toEqual({ re: -1, im: 0 });
    expect(cPow({ re: 2, im: 0 }, -1)).toEqual({ re: 0.5, im: 0 });
    const root = cPow({ re: 4, im: 0 }, 0.5);
    expect(root.re).toBeCloseTo(2, 14);
    expect(root.im).toBeCloseTo(0, 14);
    expect(() => cPow({ re: 0, im: 0 }, -1)).toThrow();
    expect(cSqrt({ re: -4, im: 0 })).toEqual({ re: 0, im: 2 });
  });

  it("formats results", () => {
    expect(formatComplex({ re: 3, im: -4 })).toBe("3 − 4i");
    expect(formatComplex({ re: 0, im: 1 })).toBe("i");
    expect(formatComplex({ re: 0, im: -1 })).toBe("−i");
    expect(formatComplex({ re: -1.5, im: 0 })).toBe("−1.5");
    expect(formatComplex({ re: 0, im: 0 })).toBe("0");
    expect(formatComplex({ re: 2, im: 1e-17 })).toBe("2");
  });
});

describe("polynomials", () => {
  it("parses terms", () => {
    expect(parsePolynomial("3x^3 - 2x + 1")).toEqual([1, -2, 0, 3]);
    expect(parsePolynomial("x² − 4")).toEqual([-4, 0, 1]);
    expect(parsePolynomial("-x + 0.5")).toEqual([0.5, -1]);
    expect(parsePolynomial("1/2x^2 + 3")).toEqual([3, 0, 0.5]);
    expect(parsePolynomial("2*x^2")).toEqual([0, 0, 2]);
    expect(parsePolynomial("x + x")).toEqual([0, 2]);
    expect(parsePolynomial("5")).toEqual([5]);
  });

  it("rejects what it cannot read", () => {
    for (const bad of ["x^-1", "3y", "", "x^25", "2^3", "3x +", "x^0.5"])
      expect(() => parsePolynomial(bad)).toThrow();
  });

  it("formats", () => {
    expect(formatPolynomial([1, -2, 0, 3])).toBe("3x^3 − 2x + 1");
    expect(formatPolynomial([0])).toBe("0");
    expect(formatPolynomial([-1, 0, -1])).toBe("−x^2 − 1");
  });

  it("does arithmetic and long division", () => {
    expect(multiplyPoly([1, 1], [-1, 1])).toEqual([-1, 0, 1]);
    expect(addPoly([1, 2, 3], [1, 2, 3], true)).toEqual([0]);
    const d = dividePoly([-6, 11, -6, 1], [-1, 1]);
    expect(d.quotient).toEqual([6, -5, 1]);
    expect(d.remainder).toEqual([0]);
    // x² + 1 = (x − 1)(x + 1) + 2
    const r = dividePoly([1, 0, 1], [-1, 1]);
    expect(r.quotient).toEqual([1, 1]);
    expect(r.remainder).toEqual([2]);
    expect(dividePoly([1, 1], [0, 0, 1]).quotient).toEqual([0]);
    expect(() => dividePoly([1, 1], [0])).toThrow();
    expect(evaluatePoly([4, -3, 0, 2], 2)).toBe(14);
    expect(derivativePoly([1, -2, 0, 3])).toEqual([-2, 0, 9]);
  });

  it("finds real roots, including repeated ones", () => {
    expect(realRoots([4, 0, -5, 0, 1])).toEqual([-2, -1, 1, 2]);
    // (x − 1)²(x + 2) = x³ − 3x + 2
    expect(realRoots([2, -3, 0, 1])).toEqual([-2, 1]);
    expect(realRoots([1, 0, 1])).toEqual([]);
    expect(realRoots([0, 0, 0, 1])).toEqual([0]);
    expect(realRoots([-2, 0, 0, 1])[0]).toBeCloseTo(Math.cbrt(2), 10);
    expect(realRoots([-3, 2])).toEqual([1.5]);
    // x³ + x + 1 has one real root ≈ −0.6823278038
    expect(realRoots([1, 1, 0, 1])[0]).toBeCloseTo(-0.6823278038, 9);
    expect(realRoots([-1, 0, 0, 0, 0, 0, 1])).toEqual([-1, 1]);
  });

  it("finds complex roots as conjugate pairs", () => {
    expect(complexRoots([1, 0, 1])).toEqual([{ re: 0, im: 1 }]);
    const sixth = complexRoots([-1, 0, 0, 0, 0, 0, 1]);
    expect(sixth).toHaveLength(2);
    for (const z of sixth) expect(Math.hypot(z.re, z.im)).toBeCloseTo(1, 9);
  });
});
