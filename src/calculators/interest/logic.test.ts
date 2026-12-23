import { describe, expect, it } from "vitest";
import { compoundInterest, effectiveAnnualRate, simpleInterest } from "./logic";

describe("simpleInterest", () => {
  it("applies SI = PRT/100", () => {
    const r = simpleInterest({ principal: 10_000, annualRate: 5, years: 3 });
    expect(r.interest).toBe(1500);
    expect(r.amount).toBe(11_500);
    expect(r.yearly.map((y) => y.interest)).toEqual([500, 500, 500]);
  });

  it("handles fractional years", () => {
    const r = simpleInterest({ principal: 10_000, annualRate: 6, years: 1.5 });
    expect(r.interest).toBeCloseTo(900, 10);
    expect(r.yearly).toHaveLength(2);
    expect(r.yearly[1].interest).toBeCloseTo(300, 10);
  });
});

describe("compoundInterest", () => {
  it("compounds yearly", () => {
    const r = compoundInterest({
      principal: 10_000,
      annualRate: 10,
      years: 2,
      compounding: 1,
    });
    expect(r.amount).toBeCloseTo(12_100, 8);
    expect(r.interest).toBeCloseTo(2_100, 8);
    expect(r.yearly[1].interest).toBeCloseTo(1_100, 8);
  });

  it("compounds quarterly", () => {
    const r = compoundInterest({
      principal: 100_000,
      annualRate: 8,
      years: 5,
      compounding: 4,
    });
    // 1,00,000 × 1.02^20
    expect(r.amount).toBeCloseTo(148_594.74, 2);
  });

  it("gives the effective annual rate", () => {
    expect(effectiveAnnualRate(12, 12)).toBeCloseTo(12.6825, 4);
    expect(effectiveAnnualRate(10, 1)).toBeCloseTo(10, 10);
  });

  it("rejects invalid input", () => {
    expect(() =>
      simpleInterest({ principal: 0, annualRate: 5, years: 1 }),
    ).toThrow("Principal");
    expect(() =>
      compoundInterest({
        principal: 1,
        annualRate: 5,
        years: 0,
        compounding: 1,
      }),
    ).toThrow("Time period");
  });
});
