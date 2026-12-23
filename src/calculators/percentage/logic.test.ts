import { describe, expect, it } from "vitest";
import { percentChange, percentOf, whatPercent } from "./logic";

describe("percentOf", () => {
  it("calculates a normal percentage", () => {
    expect(percentOf(20, 150).value).toBe(30);
  });
  it("handles zero values", () => {
    expect(percentOf(0, 500).value).toBe(0);
    expect(percentOf(25, 0).value).toBe(0);
  });
  it("handles negatives and decimals without float noise", () => {
    expect(percentOf(-10, 50).value).toBe(-5);
    expect(percentOf(0.1, 0.3).value).toBe(0.0003);
    expect(percentOf(7, 19.99).value).toBe(1.3993);
  });
  it("handles very large values", () => {
    expect(percentOf(50, 1e15).value).toBe(5e14);
  });
  it("returns explanation steps", () => {
    expect(percentOf(20, 150).steps).toHaveLength(2);
  });
});

describe("whatPercent", () => {
  it("calculates the share of a whole", () => {
    expect(whatPercent(30, 150).value).toBe(20);
    expect(whatPercent(1, 3).value).toBeCloseTo(33.3333333333, 9);
  });
  it("allows values above 100%", () => {
    expect(whatPercent(300, 150).value).toBe(200);
  });
  it("rejects a zero whole", () => {
    expect(() => whatPercent(5, 0)).toThrow(RangeError);
  });
});

describe("percentChange", () => {
  it("calculates an increase", () => {
    expect(percentChange(80, 100).value).toBe(25);
  });
  it("calculates a decrease", () => {
    expect(percentChange(100, 80).value).toBe(-20);
  });
  it("uses the absolute original value for negative bases", () => {
    expect(percentChange(-50, -25).value).toBe(50);
  });
  it("rejects a zero original value", () => {
    expect(() => percentChange(0, 10)).toThrow(RangeError);
  });
});
