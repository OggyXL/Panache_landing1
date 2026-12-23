import { describe, expect, it } from "vitest";
import { formatNumber, round } from "./format";

describe("round", () => {
  it("rounds half away from zero without float artefacts", () => {
    expect(round(1.005, 2)).toBe(1.01);
    expect(round(2.675, 2)).toBe(2.68);
    expect(round(-1.005, 2)).toBe(-1.01);
    expect(round(0.1 + 0.2, 10)).toBe(0.3);
  });
  it("supports zero decimals and zero", () => {
    expect(round(2.5, 0)).toBe(3);
    expect(round(0, 4)).toBe(0);
  });
  it("keeps very large and very small values", () => {
    expect(round(5e14, 10)).toBe(5e14);
    expect(round(1.23456e-7, 10)).toBe(1.235e-7);
  });
  it("passes through non-finite values", () => {
    expect(round(Number.NaN)).toBeNaN();
    expect(round(Infinity)).toBe(Infinity);
  });
});

describe("formatNumber", () => {
  it("formats with Indian digit grouping by default", () => {
    expect(formatNumber(1234567.891, 2)).toBe("12,34,567.89");
  });
  it("trims trailing zeros", () => {
    expect(formatNumber(2.5)).toBe("2.5");
  });
});
