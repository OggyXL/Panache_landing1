import { describe, expect, it } from "vitest";
import { calculateLoan, emi } from "./logic";

describe("emi", () => {
  it("matches the standard formula for a home loan", () => {
    // ₹50,00,000 at 8.5% for 20 years: widely published EMI ≈ ₹43,391.
    expect(emi(5_000_000, 8.5, 240)).toBeCloseTo(43391.16, 1);
  });

  it("matches a small personal loan", () => {
    // ₹1,00,000 at 12% for 12 months ≈ ₹8,884.88.
    expect(emi(100_000, 12, 12)).toBeCloseTo(8884.88, 2);
  });

  it("splits the principal evenly at 0% interest", () => {
    expect(emi(120_000, 0, 12)).toBe(10_000);
  });
});

describe("calculateLoan", () => {
  it("builds a schedule that repays the loan exactly", () => {
    const r = calculateLoan({ principal: 100_000, annualRate: 12, months: 12 });
    expect(r.monthly).toHaveLength(12);
    expect(r.monthly.at(-1)!.balance).toBe(0);
    const repaid = r.monthly.reduce((s, row) => s + row.principal, 0);
    expect(repaid).toBeCloseTo(100_000, 6);
    expect(r.totalInterest).toBeCloseTo(6618.55, 1);
    expect(r.totalPayment).toBeCloseTo(106_618.55, 1);
    // First month: interest = 1% of 1,00,000.
    expect(r.monthly[0].interest).toBeCloseTo(1000, 6);
  });

  it("groups the schedule by year, including a partial final year", () => {
    const r = calculateLoan({ principal: 500_000, annualRate: 9, months: 30 });
    expect(r.yearly.map((y) => y.period)).toEqual([1, 2, 3]);
    expect(r.yearly[2].balance).toBe(0);
    const yearlyTotal = r.yearly.reduce((s, y) => s + y.payment, 0);
    expect(yearlyTotal).toBeCloseTo(r.totalPayment, 6);
  });

  it("rejects invalid input", () => {
    expect(() =>
      calculateLoan({ principal: 0, annualRate: 8, months: 12 }),
    ).toThrow("Loan amount");
    expect(() =>
      calculateLoan({ principal: 1000, annualRate: -1, months: 12 }),
    ).toThrow("negative");
    expect(() =>
      calculateLoan({ principal: 1000, annualRate: 8, months: 0 }),
    ).toThrow("at least 1 month");
  });
});
