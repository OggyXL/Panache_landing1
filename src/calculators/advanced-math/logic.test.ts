import { describe, expect, it } from "vitest";
import * as L from "./logic";
import { formatQ, parseQ } from "./rational";

const q = (s: string) => parseQ(s)!;
const value = (r: L.TrigResult, name: L.TrigName) =>
  r.values.find((v) => v.name === name)!;

describe("trigonometry", () => {
  it("gives exact values at special angles", () => {
    const r = L.trigonometry(30, "deg");
    expect(value(r, "sin")).toEqual({ name: "sin", value: 0.5, exact: "1/2" });
    expect(value(r, "cos").exact).toBe("√3/2");
    expect(value(r, "cos").value).toBeCloseTo(Math.sqrt(3) / 2, 12);
    expect(value(r, "csc").value).toBe(2);
    expect(value(r, "cot").value).toBeCloseTo(Math.sqrt(3), 12);
  });

  it("applies quadrant signs (ASTC)", () => {
    const r = L.trigonometry(150, "deg");
    expect(r.quadrant).toBe(2);
    expect(r.reference).toBe(30);
    expect(value(r, "sin").exact).toBe("1/2");
    expect(value(r, "cos").exact).toBe("−√3/2");
    expect(value(r, "tan").exact).toBe("−√3/3");
    const third = L.trigonometry(225, "deg");
    expect(value(third, "tan").value).toBe(1);
    expect(value(third, "sin").exact).toBe("−√2/2");
    expect(value(L.trigonometry(345, "deg"), "sin").exact).toBe("−(√6 − √2)/4");
  });

  it("handles radians, negative angles and angles over 360°", () => {
    const r = L.trigonometry(-Math.PI / 4, "rad");
    expect(r.degrees).toBeCloseTo(-45, 12);
    expect(r.normalized).toBe(315);
    expect(r.quadrant).toBe(4);
    expect(value(r, "tan").value).toBe(-1);
    expect(value(L.trigonometry(390, "deg"), "sin").value).toBe(0.5);
  });

  it("marks undefined values on the axes", () => {
    const r = L.trigonometry(90, "deg");
    expect(value(r, "tan").value).toBeNull();
    expect(value(r, "sec").value).toBeNull();
    expect(value(r, "cos").value).toBe(0);
    const r180 = L.trigonometry(180, "deg");
    expect(value(r180, "cos").exact).toBe("−1");
    expect(value(r180, "sin").exact).toBe("0");
    expect(value(r180, "cot").value).toBeNull();
    expect(value(L.trigonometry(270, "deg"), "sin").value).toBe(-1);
  });

  it("gives decimals for other angles", () => {
    const r = L.trigonometry(37, "deg");
    expect(r.special).toBe(false);
    // sin 37° from a table: 0.6018150232
    expect(value(r, "sin").value).toBeCloseTo(0.6018150232, 10);
    expect(value(r, "sin").exact).toBeNull();
  });

  it("rejects absurd angles", () => {
    expect(() => L.trigonometry(1e12, "deg")).toThrow();
  });

  it("writes multiples of π", () => {
    expect(L.piMultiple(150)).toBe("5π/6");
    expect(L.piMultiple(-45)).toBe("−π/4");
    expect(L.piMultiple(180)).toBe("π");
    expect(L.piMultiple(360)).toBe("2π");
    expect(L.piMultiple(0)).toBe("0");
    expect(L.piMultiple(37)).toBeNull();
  });
});

describe("inverse trigonometry", () => {
  it("returns principal values", () => {
    expect(L.inverseTrig("asin", 0.5)).toBeCloseTo(Math.PI / 6, 14);
    expect(L.inverseTrig("acos", -1)).toBeCloseTo(Math.PI, 14);
    expect(L.inverseTrig("atan", 1)).toBeCloseTo(Math.PI / 4, 14);
    expect(L.inverseTrig("acsc", 2)).toBeCloseTo(Math.PI / 6, 14);
    expect(L.inverseTrig("asec", 2)).toBeCloseTo(Math.PI / 3, 14);
    expect(L.inverseTrig("acot", 1)).toBeCloseTo(Math.PI / 4, 14);
    expect(L.inverseTrig("acot", -1)).toBeCloseTo((3 * Math.PI) / 4, 14);
    expect(L.inverseTrig("asin", 0)).toBe(0);
  });

  it("explains domain errors", () => {
    expect(() => L.inverseTrig("asin", 2)).toThrow(/−1 ≤ x ≤ 1/);
    expect(() => L.inverseTrig("acos", -1.0001)).toThrow();
    expect(() => L.inverseTrig("acsc", 0.5)).toThrow(/x ≤ −1 or x ≥ 1/);
  });

  it("atan2 finds the right quadrant", () => {
    expect(L.atan2(1, -1)).toBeCloseTo((3 * Math.PI) / 4, 14);
    expect(L.atan2(-1, -1)).toBeCloseTo((-3 * Math.PI) / 4, 14);
    expect(() => L.atan2(0, 0)).toThrow();
  });
});

describe("logarithms", () => {
  it("computes logs in any base", () => {
    expect(L.logarithm(1000, 10)).toBe(3);
    expect(L.logarithm(8, 2)).toBe(3);
    expect(L.logarithm(0.01, 10)).toBe(-2);
    expect(L.logarithm(2, 8)).toBeCloseTo(1 / 3, 14);
    expect(L.logarithm(Math.E, Math.E)).toBe(1);
    expect(L.logarithm(1, 7)).toBe(0);
    expect(L.logarithm(1e300, 10)).toBe(300);
  });

  it("rejects invalid input", () => {
    expect(() => L.logarithm(0, 10)).toThrow(/greater than 0/);
    expect(() => L.logarithm(-5, 10)).toThrow();
    expect(() => L.logarithm(5, 1)).toThrow(/cannot be 1/);
    expect(() => L.logarithm(5, -2)).toThrow();
  });

  it("solves for the argument and the base", () => {
    expect(L.antilog(10, 3)).toBe(1000);
    expect(L.antilog(2, -1)).toBe(0.5);
    expect(L.solveLogBase(81, 4)).toBe(3);
    expect(L.solveLogBase(8, -3)).toBe(0.5);
    expect(() => L.solveLogBase(5, 0)).toThrow();
    expect(() => L.solveLogBase(1, 2)).toThrow();
  });

  it("recognises simple fractions", () => {
    expect(L.simpleFraction(0.75)).toEqual({ n: 3, d: 4 });
    expect(L.simpleFraction(1 / 3)).toEqual({ n: 1, d: 3 });
    expect(L.simpleFraction(Math.PI)).toBeNull();
  });
});

describe("exponents", () => {
  it("raises to whole-number powers exactly", () => {
    expect(L.power(2, q("10"))).toMatchObject({ value: 1024, exact: "1024" });
    expect(L.power(-2, q("3"))).toMatchObject({ value: -8, exact: "−8" });
    // 3^100 (48 digits), a well-known value
    expect(L.power(3, q("100")).exact).toBe(
      "515377520732011331036461129765621272702107522001",
    );
  });

  it("handles negative exponents as reciprocals", () => {
    expect(L.power(2, q("-3"))).toMatchObject({ value: 0.125, exact: "1/8" });
    expect(L.power(-2, q("-3"))).toMatchObject({
      value: -0.125,
      exact: "−1/8",
    });
  });

  it("handles fractional exponents and negative bases", () => {
    expect(L.power(16, q("0.25")).value).toBe(2);
    expect(L.power(2, q("1/2")).value).toBeCloseTo(Math.SQRT2, 14);
    expect(L.power(8, q("2/3")).value).toBe(4);
    expect(L.power(-8, q("1/3")).value).toBe(-2);
    expect(L.power(-8, q("2/3")).value).toBe(4);
    expect(L.power(-32, q("0.2")).value).toBe(-2);
    const even = L.power(-8, q("1/2"));
    expect(even.value).toBeNull();
    expect(even.complex!.re).toBe(0);
    expect(even.complex!.im).toBeCloseTo(Math.sqrt(8), 12);
  });

  it("handles zero", () => {
    expect(L.power(0, q("5")).value).toBe(0);
    expect(L.power(0, q("0")).value).toBe(1);
    expect(() => L.power(0, q("-1"))).toThrow(/undefined/);
  });

  it("solves for the exponent and the base", () => {
    expect(L.solveExponent(2, 1024)).toBe(10);
    expect(L.solveExponent(10, 0.001)).toBe(-3);
    expect(() => L.solveExponent(1, 5)).toThrow();
    expect(() => L.solveExponent(2, -4)).toThrow();
    expect(L.solveBase(3, 125)).toEqual([5]);
    expect(L.solveBase(4, 16)).toEqual([-2, 2]);
    expect(L.solveBase(3, -27)).toEqual([-3]);
    expect(L.solveBase(0.5, 4)).toEqual([16]);
    expect(() => L.solveBase(2, -4)).toThrow();
    expect(() => L.solveBase(0, 4)).toThrow();
  });
});

describe("permutations and combinations", () => {
  it("counts without repetition", () => {
    expect(L.permutations(10, 3)).toBe(BigInt(720));
    expect(L.permutations(5, 5)).toBe(BigInt(120));
    expect(L.permutations(5, 0)).toBe(BigInt(1));
    expect(L.permutations(0, 0)).toBe(BigInt(1));
    expect(L.combinations(10, 3)).toBe(BigInt(120));
    expect(L.combinations(52, 5)).toBe(BigInt(2598960));
    expect(L.combinations(10, 0)).toBe(BigInt(1));
  });

  it("counts with repetition", () => {
    expect(L.permutations(10, 3, true)).toBe(BigInt(1000));
    expect(L.combinations(5, 3, true)).toBe(BigInt(35)); // C(7, 3)
    expect(L.combinations(0, 0, true)).toBe(BigInt(1));
    expect(L.combinations(0, 2, true)).toBe(BigInt(0));
  });

  it("is exact for large n", () => {
    // 1000! has 2,568 digits; C(1000, 500) ≈ 2.7029 × 10^299 has 300.
    expect(L.permutations(1000, 1000).toString()).toHaveLength(2568);
    const c = L.combinations(1000, 500).toString();
    expect(c).toHaveLength(300);
    expect(c.startsWith("27028824")).toBe(true);
  });

  it("validates input", () => {
    expect(() => L.permutations(3, 5)).toThrow(/cannot be larger/);
    expect(() => L.combinations(1001, 2)).toThrow(/1000/);
    expect(() => L.combinations(5.5, 2)).toThrow();
    expect(() => L.combinations(-1, 0)).toThrow();
  });

  it("formats big integers", () => {
    expect(L.groupIndian(BigInt(1234567))).toBe("12,34,567");
    expect(L.groupIndian(BigInt(100))).toBe("100");
    expect(L.groupIndian(BigInt(1000))).toBe("1,000");
    expect(L.groupIndian(BigInt(-2598960))).toBe("−25,98,960");
    expect(L.scientificBig(BigInt(10) ** BigInt(20))).toBe("1 × 10^20");
    expect(L.scientificBig(BigInt(720))).toBe("720");
  });
});

describe("probability", () => {
  it("single events", () => {
    const r = L.singleEvent(1, 6);
    expect(r.p).toBeCloseTo(1 / 6, 15);
    expect(r.notP).toBeCloseTo(5 / 6, 15);
    expect(() => L.singleEvent(7, 6)).toThrow();
    expect(() => L.singleEvent(0, 0)).toThrow();
    expect(L.singleEvent(0, 4).p).toBe(0);
  });

  it("two independent events", () => {
    expect(L.twoEvents(0.5, 0.4, "independent")).toEqual({
      and: 0.2,
      or: 0.7,
      notA: 0.5,
      notB: 0.6,
      neither: 0.3,
      exactlyOne: 0.5,
      aGivenB: 0.5,
      bGivenA: 0.4,
    });
  });

  it("mutually exclusive and overlapping events", () => {
    const ex = L.twoEvents(0.3, 0.5, "exclusive");
    expect(ex.and).toBe(0);
    expect(ex.or).toBe(0.8);
    expect(() => L.twoEvents(0.7, 0.5, "exclusive")).toThrow(/above 1/);
    expect(L.twoEvents(0.5, 0.4, "overlap", 0.1).or).toBe(0.8);
    expect(() => L.twoEvents(0.5, 0.4, "overlap", 0.6)).toThrow();
    expect(() => L.twoEvents(0.9, 0.8, "overlap", 0.5)).toThrow();
    expect(() => L.twoEvents(1.2, 0.4, "independent")).toThrow();
  });

  it("at least once in n trials", () => {
    const coin = L.atLeastOnce(0.5, 3);
    expect(coin.atLeastOnce).toBeCloseTo(0.875, 15);
    expect(coin.trialsFor50).toBe(1);
    expect(coin.trialsFor95).toBe(5); // 0.5^4 = 0.0625 > 0.05, 0.5^5 < 0.05
    // A six in four rolls: 1 − (5/6)^4 = 671/1296
    expect(L.atLeastOnce(1 / 6, 4).atLeastOnce).toBeCloseTo(671 / 1296, 14);
    expect(L.atLeastOnce(0, 10).trialsFor50).toBeNull();
    expect(L.atLeastOnce(1, 10).atLeastOnce).toBe(1);
    expect(() => L.atLeastOnce(0.5, 0)).toThrow();
  });
});

describe("quadratic equations", () => {
  it("two rational roots", () => {
    const r = L.quadratic(1, -3, 2);
    expect(r.roots).toEqual([1, 2]);
    expect(r.discriminant).toBe(1);
    expect(r.vertex).toEqual({ x: 1.5, y: -0.25 });
    expect(r.exactRoots).toEqual(["1", "2"]);
    expect(r.factored).toBe("(x − 1)(x − 2)");
  });

  it("irrational and complex roots in exact form", () => {
    expect(L.quadratic(1, -3, 1).exactRoots).toEqual(["(3 ± √5)/2"]);
    expect(L.quadratic(1, 0, -2).exactRoots).toEqual(["±√2"]);
    const c = L.quadratic(1, 2, 5);
    expect(c.kind).toBe("complex");
    expect(c.complex).toEqual({ re: -1, im: 2 });
    expect(c.exactRoots).toEqual(["−1 ± 2i"]);
    expect(L.quadratic(1, 0, 1).exactRoots).toEqual(["±i"]);
  });

  it("repeated roots and a negative leading coefficient", () => {
    const r = L.quadratic(2, -4, 2);
    expect(r.kind).toBe("one real");
    expect(r.roots).toEqual([1]);
    expect(r.factored).toBe("2(x − 1)²");
    const n = L.quadratic(-1, 0, 4);
    expect(n.roots).toEqual([-2, 2]);
    expect(n.exactRoots).toEqual(["−2", "2"]);
  });

  it("is numerically stable and validates a", () => {
    const r = L.quadratic(1, 1e8, 1);
    expect(r.roots[1]).toBeCloseTo(-1e-8, 20);
    expect(r.roots[0]).toBeCloseTo(-1e8, 0);
    expect(() => L.quadratic(0, 2, 1)).toThrow(/linear/);
    expect(L.quadratic(0.5, -1.5, 1).roots).toEqual([1, 2]);
  });
});

describe("linear equations", () => {
  const solve = (s: string) => L.solveLinearEquation(s);
  it("solves with exact fractions", () => {
    expect(formatQ(solve("3x + 5 = 2x - 7").x!)).toBe("−12");
    expect(formatQ(solve("2(x + 3) = x/2 - 1").x!)).toBe("−14/3");
    expect(formatQ(solve("x/3 + 1/2 = 1").x!)).toBe("3/2");
    expect(formatQ(solve("0.1x + 0.2 = 0.3").x!)).toBe("1");
    expect(formatQ(solve("2^3 x = 16").x!)).toBe("2");
    expect(formatQ(solve("-(x - 4) = 2").x!)).toBe("2");
    expect(formatQ(solve("5 = x").x!)).toBe("5");
  });

  it("detects no solution and infinitely many", () => {
    expect(solve("2x + 1 = 2x + 3").kind).toBe("none");
    expect(solve("2(x + 1) = 2x + 2").kind).toBe("infinite");
  });

  it("rejects non-linear or malformed equations", () => {
    expect(() => solve("x*x = 4")).toThrow(/quadratic/);
    expect(() => solve("x^2 = 1")).toThrow(/not linear/);
    expect(() => solve("1/x = 2")).toThrow(/not supported/);
    expect(() => solve("3y = 2")).toThrow(/Only the variable x/);
    expect(() => solve("x + 1")).toThrow(/single "="/);
    expect(() => solve("x = ")).toThrow();
    expect(() => solve("(x + 1 = 2")).toThrow(/bracket/);
    expect(() => solve("x / 0 = 1")).toThrow(/zero/);
  });
});

describe("systems of linear equations", () => {
  it("unique solutions", () => {
    const two = L.solveSystem([
      [2, 3, 8],
      [1, -1, -1],
    ]);
    expect(two.kind).toBe("unique");
    expect(two.values!.map(formatQ)).toEqual(["1", "2"]);
    const three = L.solveSystem([
      [1, 1, 1, 6],
      [2, -1, 1, 3],
      [1, 2, -1, 2],
    ]);
    expect(three.values!.map(formatQ)).toEqual(["1", "2", "3"]);
    const frac = L.solveSystem([
      [3, 1, 1],
      [1, 3, 1],
    ]);
    expect(frac.values!.map(formatQ)).toEqual(["1/4", "1/4"]);
  });

  it("no solution and infinitely many", () => {
    expect(
      L.solveSystem([
        [1, 1, 2],
        [1, 1, 3],
      ]).kind,
    ).toBe("none");
    const inf = L.solveSystem([
      [1, 2, 3],
      [2, 4, 6],
    ]);
    expect(inf.kind).toBe("infinite");
    expect(inf.general).toEqual(["x = 3 − 2t", "y = t (any value)"]);
  });

  it("determinants for Cramer's rule", () => {
    expect(
      L.det([
        [2, 3],
        [1, -1],
      ]),
    ).toBe(-5);
    expect(
      L.det([
        [1, 1, 1],
        [2, -1, 1],
        [1, 2, -1],
      ]),
    ).toBe(7);
  });
});
