import { describe, expect, it } from "vitest";
import { convertPay, inHandSalary, type InHandInput } from "./logic";

const base: InHandInput = {
  ctc: 1_200_000,
  basicPercent: 50,
  hraPercent: 50,
  pf: "full",
  gratuityInCtc: false,
  professionalTax: 2_500,
  monthlyRent: 0,
  metro: true,
  regime: "new",
  extra80C: 0,
};

describe("inHandSalary", () => {
  it("breaks down a ₹12 lakh CTC under the new regime", () => {
    const r = inHandSalary(base);
    expect(r.basic).toBe(600_000);
    expect(r.employerPf).toBe(72_000);
    expect(r.grossSalary).toBe(1_128_000);
    expect(r.hra).toBe(300_000);
    expect(r.specialAllowance).toBe(228_000);
    // Taxable 10,53,000 ≤ 12 lakh → nil tax after rebate.
    expect(r.tax.totalTax).toBe(0);
    expect(r.annualInHand).toBe(1_128_000 - 72_000 - 2_500);
    expect(r.monthlyInHand).toBeCloseTo(r.annualInHand / 12, 10);
  });

  it("caps PF at the wage ceiling and deducts gratuity", () => {
    const r = inHandSalary({ ...base, pf: "ceiling", gratuityInCtc: true });
    // Basic is ₹50,000 a month, above the ₹25,000 ceiling: 12% × 25,000 × 12.
    expect(r.employerPf).toBe(36_000);
    expect(r.gratuity).toBeCloseTo(28_860, 6);
  });

  it("uses HRA exemption and 80C in the old regime", () => {
    const r = inHandSalary({
      ...base,
      ctc: 2_000_000,
      regime: "old",
      monthlyRent: 30_000,
      extra80C: 50_000,
    });
    expect(r.hraExempt).toBeGreaterThan(0);
    expect(r.tax.deductions).toBe(r.hraExempt + 150_000 + 2_500);
  });

  it("rejects impossible structures", () => {
    expect(() =>
      inHandSalary({ ...base, basicPercent: 90, hraPercent: 50 }),
    ).toThrow("exceed the CTC");
    expect(() => inHandSalary({ ...base, ctc: 0 })).toThrow("CTC");
  });
});

describe("convertPay", () => {
  it("converts monthly salary to other periods", () => {
    const r = convertPay({
      amount: 52_000,
      period: "month",
      hoursPerDay: 8,
      daysPerWeek: 5,
    });
    expect(r.year).toBe(624_000);
    expect(r.week).toBe(12_000);
    expect(r.day).toBe(2_400);
    expect(r.hour).toBe(300);
  });

  it("round-trips hourly pay", () => {
    const r = convertPay({
      amount: 500,
      period: "hour",
      hoursPerDay: 9,
      daysPerWeek: 6,
    });
    expect(r.hour).toBeCloseTo(500, 10);
    expect(r.year).toBe(500 * 9 * 6 * 52);
  });
});
