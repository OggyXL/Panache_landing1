import { describe, expect, it } from "vitest";
import { lumpsum, sip, sipFormula } from "./logic";

describe("sip", () => {
  it("matches the common SIP formula", () => {
    // ₹10,000/month, 12% for 10 years ≈ ₹23,23,391.
    const r = sip({ monthly: 10_000, annualReturn: 12, years: 10 });
    expect(r.invested).toBe(1_200_000);
    expect(r.value).toBeCloseTo(2_323_390.76, 0);
    expect(r.value).toBeCloseTo(sipFormula(10_000, 12, 10), 4);
    expect(r.gains).toBeCloseTo(r.value - 1_200_000, 6);
    expect(r.yearly).toHaveLength(10);
  });

  it("handles a 0% return", () => {
    const r = sip({ monthly: 1000, annualReturn: 0, years: 2 });
    expect(r.value).toBe(24_000);
    expect(sipFormula(1000, 0, 2)).toBe(24_000);
  });

  it("increases instalments each year with step-up", () => {
    const r = sip({ monthly: 1000, annualReturn: 0, years: 2, stepUp: 10 });
    expect(r.invested).toBeCloseTo(12_000 + 13_200, 6);
  });

  it("rejects invalid input", () => {
    expect(() => sip({ monthly: 0, annualReturn: 12, years: 5 })).toThrow(
      "Monthly",
    );
    expect(() => sip({ monthly: 10, annualReturn: 12, years: 0 })).toThrow(
      "Time period",
    );
    expect(() => sip({ monthly: 10, annualReturn: 12, years: 1.5 })).toThrow(
      "whole number",
    );
  });
});

describe("lumpsum", () => {
  it("compounds annually", () => {
    const r = lumpsum({ amount: 100_000, annualReturn: 12, years: 10 });
    expect(r.value).toBeCloseTo(310_584.82, 1);
    expect(r.gains).toBeCloseTo(210_584.82, 1);
    expect(r.yearly[0].value).toBeCloseTo(112_000, 6);
  });
});
