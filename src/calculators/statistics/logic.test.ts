import { describe, expect, it } from "vitest";
import * as s from "./logic";

const data = [2, 4, 4, 4, 5, 5, 7, 9];

describe("parsing", () => {
  it("accepts mixed separators and rejects junk", () => {
    expect(s.parseData("1, 2;3\n4\t-5 .5 1e3").values).toEqual([
      1, 2, 3, 4, -5, 0.5, 1000,
    ]);
    expect(s.parseData("1 two 3").invalid).toEqual(["two"]);
    expect(() => s.validateData("1 x")).toThrow('Not a number: "x"');
    expect(() => s.validateData("  ")).toThrow("at least one");
    expect(() => s.validateData("5", 2)).toThrow("at least 2");
  });
});

describe("descriptive statistics", () => {
  it("matches the textbook example", () => {
    const r = s.summary(data, false);
    expect(r.mean).toBe(5);
    expect(r.median).toBe(4.5);
    expect(r.modes).toEqual({ values: [4], count: 3 });
    expect(r.range).toBe(7);
    expect(r.variance).toBe(4);
    expect(r.sd).toBe(2);
    expect(s.variance(data, true)).toBeCloseTo(32 / 7, 12);
  });

  it("reports multiple modes or none", () => {
    expect(s.modes([1, 1, 2, 2, 3]).values).toEqual([1, 2]);
    expect(s.modes([1, 2, 3]).values).toEqual([]);
    expect(s.modes([7]).values).toEqual([7]);
  });

  it("handles a single value", () => {
    const r = s.summary([3], true);
    expect(r.sd).toBeUndefined();
    expect(s.summary([3], false).sd).toBe(0);
  });

  it("stays accurate with large offsets", () => {
    const xs = [1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16];
    expect(s.variance(xs, true)).toBeCloseTo(30, 6);
  });
});

describe("percentiles and quartiles", () => {
  it("interpolates like Excel", () => {
    const xs = [15, 20, 35, 40, 50];
    expect(s.percentile(xs, 40)).toBe(29); // PERCENTILE.INC
    expect(s.percentile(xs, 0)).toBe(15);
    expect(s.percentile(xs, 100)).toBe(50);
    expect(() => s.percentile(xs, 101)).toThrow();
  });

  it("computes both quartile methods", () => {
    const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    expect(s.quartiles(xs, "inclusive")).toMatchObject({ q1: 3, q2: 5, q3: 7 });
    expect(s.quartiles(xs, "exclusive")).toMatchObject({
      q1: 2.5,
      q2: 5,
      q3: 7.5,
    });
    const withOutlier = s.quartiles([1, 2, 3, 4, 5, 6, 100], "exclusive");
    expect(withOutlier.outliers).toEqual([100]);
  });

  it("ranks values", () => {
    expect(s.percentileRank([1, 2, 3, 4], 3)).toBe(62.5);
  });
});

describe("normal distribution", () => {
  it("matches standard normal tables", () => {
    expect(s.normalCdf(0)).toBeCloseTo(0.5, 15);
    expect(s.normalCdf(1.96)).toBeCloseTo(0.9750021, 7);
    expect(s.normalCdf(-1)).toBeCloseTo(0.1586553, 7);
    expect(s.normalCdf(3)).toBeCloseTo(0.9986501, 7);
    expect(s.normalCdf(-5)).toBeCloseTo(2.8665e-7, 10);
  });

  it("computes z-scores", () => {
    const r = s.zScore(85, 70, 10);
    expect(r.z).toBe(1.5);
    expect(r.below).toBeCloseTo(0.9331928, 7);
    expect(() => s.zScore(1, 0, 0)).toThrow();
  });
});

describe("paired data", () => {
  it("fits a perfect line", () => {
    const r = s.linearRegression([1, 2, 3, 4], [3, 5, 7, 9]);
    expect(r.slope).toBeCloseTo(2, 12);
    expect(r.intercept).toBeCloseTo(1, 12);
    expect(r.r2).toBeCloseTo(1, 12);
    expect(r.predict(10)).toBeCloseTo(21, 10);
  });

  it("computes Pearson correlation", () => {
    const xs = [1, 2, 3, 4, 5];
    const ys = [2, 4, 5, 4, 5];
    expect(s.pearson(xs, ys)).toBeCloseTo(0.7745967, 6);
    expect(s.pearson(xs, [5, 4, 3, 2, 1])).toBeCloseTo(-1, 12);
    expect(s.describeCorrelation(0.77)).toBe("Strong positive");
    expect(() => s.pearson(xs, [1, 1, 1, 1, 1])).toThrow("undefined");
  });

  it("requires matching pairs", () => {
    expect(() => s.pairs("1 2 3", "1 2")).toThrow("X has 3 values but Y has 2");
    expect(() => s.linearRegression([2, 2], [1, 3])).toThrow("same");
  });
});
