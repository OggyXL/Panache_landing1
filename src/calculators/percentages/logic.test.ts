import { describe, expect, it } from "vitest";
import { formatFraction, parseFraction } from "../basic-math/logic";
import {
  applyPercent,
  discountPercent,
  fractionToPercent,
  originalBefore,
  originalPrice,
  parsePercentList,
  parseRatio,
  percentChange,
  percentDifference,
  percentToFraction,
  salePrice,
  scaleToPart,
  shareInRatio,
  simplifyRatio,
  solveProportion,
  successiveChanges,
} from "./logic";
import { parseDecimal } from "../basic-math/logic";

describe("increase and decrease", () => {
  it("applies a percentage", () => {
    expect(applyPercent(250, 20)).toBe(300);
    expect(applyPercent(1200, -25)).toBe(900);
    // 100 × 1.1 is 110.00000000000001 in binary floating point.
    expect(applyPercent(100, 10)).toBe(110);
    expect(applyPercent(0, 50)).toBe(0);
    expect(applyPercent(-200, 10)).toBe(-220);
  });

  it("finds the percentage change", () => {
    expect(percentChange(80, 100)).toBe(25);
    expect(percentChange(100, 80)).toBe(-20);
    expect(percentChange(250, 250)).toBe(0);
    // From −50 to −25 is a rise of 25 on a base of 50: +50%.
    expect(percentChange(-50, -25)).toBe(50);
    expect(percentChange(0.1, 0.3)).toBe(200);
    expect(() => percentChange(0, 5)).toThrow(/cannot be zero/);
  });

  it("reverses a change to find the original", () => {
    expect(originalBefore(300, 20)).toBe(250);
    expect(originalBefore(900, -25)).toBe(1200);
    expect(originalBefore(1e12, 0)).toBe(1e12);
    expect(() => originalBefore(10, -100)).toThrow(/cannot be reversed/);
  });

  it("combines successive changes", () => {
    expect(successiveChanges([10, -10])).toEqual({
      multiplier: 0.99,
      net: -1,
      simpleSum: 0,
    });
    // 1.2 × 1.2 = 1.44
    expect(successiveChanges([20, 20]).net).toBe(44);
    expect(() => successiveChanges([])).toThrow(/at least one/);
  });

  it("parses lists of percentages", () => {
    expect(parsePercentList("+10, -5%, 3.5")).toEqual([10, -5, 3.5]);
    expect(parsePercentList("−20 .5")).toEqual([-20, 0.5]);
    expect(() => parsePercentList("10, ten")).toThrow(/Not a percentage/);
  });
});

describe("percentage difference", () => {
  it("uses the mean as the base", () => {
    const r = percentDifference(120, 150);
    expect(r.difference).toBe(30);
    expect(r.mean).toBe(135);
    // 30 ÷ 135 × 100 = 22.2222…
    expect(r.percent).toBeCloseTo(22.2222222222, 9);
    expect(percentDifference(150, 120).percent).toBe(r.percent);
    expect(percentDifference(10, 10).percent).toBe(0);
    expect(() => percentDifference(5, -5)).toThrow(/undefined/);
  });
});

describe("ratios", () => {
  const simple = (text: string) =>
    simplifyRatio(parseRatio(text)).simplified.map(Number);

  it("simplifies whole, decimal and multi-part ratios", () => {
    expect(simple("12:18")).toEqual([2, 3]);
    expect(simple("1.5 : 2")).toEqual([3, 4]);
    expect(simple("12:18:24")).toEqual([2, 3, 4]);
    expect(simple("2 to 3")).toEqual([2, 3]);
    expect(simple("0.25:0.5:1")).toEqual([1, 2, 4]);
    expect(simple("7:13")).toEqual([7, 13]);
    expect(simple("123456789012:246913578024")).toEqual([1, 2]);
  });

  it("rejects bad ratios", () => {
    expect(() => parseRatio("5")).toThrow(/at least two/);
    expect(() => parseRatio("0:3")).toThrow(/greater than zero/);
    expect(() => parseRatio("-1:3")).toThrow(/greater than zero/);
    expect(() => parseRatio("a:3")).toThrow(/not a number/);
    expect(() => parseRatio("1:2:3:4:5:6:7:8:9:10:11")).toThrow(/at most 10/);
  });

  it("shares an amount", () => {
    expect(shareInRatio(50000, [2, 3, 5]).shares).toEqual([
      10000, 15000, 25000,
    ]);
    const thirds = shareInRatio(100, [1, 2]).shares;
    expect(thirds[0]).toBeCloseTo(33.3333333333, 9);
    expect(thirds[1]).toBeCloseTo(66.6666666667, 9);
    expect(shareInRatio(0, [1, 1]).shares).toEqual([0, 0]);
  });

  it("scales to a known part", () => {
    expect(scaleToPart([2, 3, 5], 0, 8)).toEqual({
      factor: 4,
      scaled: [8, 12, 20],
    });
    expect(scaleToPart([3, 4], 1, 2).scaled).toEqual([1.5, 2]);
    expect(() => scaleToPart([3, 4], 2, 1)).toThrow(/from 1 to 2/);
  });
});

describe("proportion", () => {
  it("solves for any missing term", () => {
    expect(solveProportion({ a: 3, b: 4, c: 6 })).toEqual({
      missing: "d",
      value: 8,
    });
    expect(solveProportion({ b: 4, c: 6, d: 8 })).toEqual({
      missing: "a",
      value: 3,
    });
    expect(solveProportion({ a: 3, c: 6, d: 8 })).toEqual({
      missing: "b",
      value: 4,
    });
    expect(solveProportion({ a: 3, b: 4, d: 8 })).toEqual({
      missing: "c",
      value: 6,
    });
    expect(solveProportion({ a: -2, b: 5, c: 4 }).value).toBe(-10);
    expect(solveProportion({ a: 1.5, b: 2.5, c: 0.3 }).value).toBe(0.5);
  });

  it("rejects impossible proportions", () => {
    expect(() => solveProportion({ a: 1, b: 2 })).toThrow(/exactly three/);
    expect(() => solveProportion({ a: 1, b: 2, c: 3, d: 4 })).toThrow(
      /exactly three/,
    );
    expect(() => solveProportion({ a: 1, b: 0, c: 3 })).toThrow(
      /cannot be zero/,
    );
    expect(() => solveProportion({ a: 0, b: 2, c: 3 })).toThrow(
      /division by zero/,
    );
    expect(() => solveProportion({ a: 0, c: 3, d: 2 })).toThrow(
      /would be zero/,
    );
  });
});

describe("fraction and percentage conversions", () => {
  const frac = (s: string) => parseFraction(s)!;
  const dec = (s: string) => parseDecimal(s)!;
  it("converts fractions to percentages exactly", () => {
    expect(formatFraction(fractionToPercent(frac("3/8")))).toBe("75/2");
    expect(formatFraction(fractionToPercent(frac("1/3")))).toBe("100/3");
    expect(formatFraction(fractionToPercent(frac("1 1/4")))).toBe("125");
  });

  it("converts percentages to fractions", () => {
    expect(formatFraction(percentToFraction(dec("12.5")))).toBe("1/8");
    expect(formatFraction(percentToFraction(dec("150")))).toBe("3/2");
    expect(formatFraction(percentToFraction(dec("0.1")))).toBe("1/1000");
    expect(formatFraction(percentToFraction(dec("-40")))).toBe("−2/5");
  });
});

describe("discounts", () => {
  it("finds the discount percentage", () => {
    const r = discountPercent(2499, 1749);
    expect(r.saving).toBe(750);
    // 750 ÷ 2499 × 100 = 30.01200480192…
    expect(r.percent).toBeCloseTo(30.0120048019, 9);
    expect(discountPercent(1000, 1000).percent).toBe(0);
    expect(discountPercent(1000, 0).percent).toBe(100);
    expect(() => discountPercent(0, 10)).toThrow(/greater than zero/);
  });

  it("finds the sale and original prices", () => {
    expect(salePrice(2499, 30)).toEqual({ saving: 749.7, sale: 1749.3 });
    expect(salePrice(500, 100).sale).toBe(0);
    // 1749 ÷ 0.7 = 2498.571428…
    expect(originalPrice(1749, 30).original).toBeCloseTo(2498.5714285714, 9);
    expect(originalPrice(800, 20)).toEqual({ original: 1000, saving: 200 });
    expect(() => originalPrice(100, 100)).toThrow(/less than 100/);
  });

  it("stacks discounts multiplicatively", () => {
    // Flat 50% then 10% more: 0.5 × 0.9 = 0.45, a 55% discount.
    expect(successiveChanges([-50, -10]).net).toBe(-55);
  });
});
