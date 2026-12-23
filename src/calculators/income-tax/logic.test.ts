import { describe, expect, it } from "vitest";
import {
  calculateTax,
  compareRegimes,
  hraExemption,
  noDeductions,
  type TaxInput,
} from "./logic";
import { rulesExpired, TAX_RULES } from "./rules";

const input = (salary: number, over: Partial<TaxInput> = {}): TaxInput => ({
  salary,
  otherIncome: 0,
  age: "below60",
  deductions: noDeductions,
  ...over,
});

describe("new regime FY 2026-27", () => {
  it("is nil up to ₹12.75 lakh salary (rebate + standard deduction)", () => {
    const r = calculateTax(input(1_275_000), "new");
    expect(r.taxableIncome).toBe(1_200_000);
    expect(r.slabTax).toBe(60_000);
    expect(r.rebate).toBe(60_000);
    expect(r.totalTax).toBe(0);
  });

  it("applies marginal relief just above ₹12 lakh", () => {
    // Taxable ₹12,10,000: slab tax 61,500 but tax limited to the 10,000 excess.
    const r = calculateTax(input(1_285_000), "new");
    expect(r.taxableIncome).toBe(1_210_000);
    expect(r.slabTax).toBe(61_500);
    expect(r.rebate).toBe(51_500);
    expect(r.totalTax).toBe(10_400); // 10,000 + 4% cess
  });

  it("has no relief once slab tax is below the excess", () => {
    // Taxable ₹15,00,000: 20,000 + 40,000 + 45,000 = 1,05,000; + cess 4,200.
    const r = calculateTax(input(1_575_000), "new");
    expect(r.slabTax).toBe(105_000);
    expect(r.rebate).toBe(0);
    expect(r.totalTax).toBe(109_200);
  });

  it("taxes ₹25 lakh at the top slab", () => {
    // 0 + 20k + 40k + 60k + 80k + 100k + 30k(1L @30%) = 3,30,000
    const r = calculateTax(input(0, { otherIncome: 2_500_000 }), "new");
    expect(r.standardDeduction).toBe(0);
    expect(r.slabTax).toBe(330_000);
    expect(r.totalTax).toBe(343_200);
  });

  it("ignores old-regime deductions but allows employer NPS", () => {
    const d = { ...noDeductions, section80C: 150_000, employerNps: 50_000 };
    const r = calculateTax(input(1_500_000, { deductions: d }), "new");
    expect(r.deductions).toBe(50_000);
    expect(r.taxableIncome).toBe(1_375_000);
  });
});

describe("old regime FY 2026-27", () => {
  it("gives the 87A rebate up to ₹5 lakh taxable", () => {
    const r = calculateTax(input(550_000), "old");
    expect(r.taxableIncome).toBe(500_000);
    expect(r.slabTax).toBe(12_500);
    expect(r.totalTax).toBe(0);
  });

  it("has no marginal relief above ₹5 lakh", () => {
    const r = calculateTax(input(560_000), "old");
    expect(r.taxableIncome).toBe(510_000);
    expect(r.totalTax).toBe(15_080); // (12,500 + 2,000) × 1.04
  });

  it("caps deductions at their legal limits", () => {
    const d = {
      ...noDeductions,
      section80C: 300_000,
      section80D: 25_000,
      homeLoanInterest: 350_000,
    };
    const r = calculateTax(input(2_000_000, { deductions: d }), "old");
    expect(r.deductions).toBe(150_000 + 25_000 + 200_000);
    expect(r.taxableIncome).toBe(2_000_000 - 50_000 - 375_000);
  });

  it("uses higher exemption limits for senior citizens", () => {
    const base = { otherIncome: 600_000, salary: 0 };
    expect(calculateTax(input(0, { ...base }), "old").slabTax).toBe(32_500);
    expect(
      calculateTax(input(0, { ...base, age: "senior" }), "old").slabTax,
    ).toBe(30_000);
    expect(
      calculateTax(input(0, { ...base, age: "superSenior" }), "old").slabTax,
    ).toBe(20_000);
  });
});

describe("surcharge", () => {
  it("applies 10% above ₹50 lakh with marginal relief", () => {
    // Taxable just over 50L: surcharge limited to the excess income.
    const at50 = calculateTax(input(0, { otherIncome: 5_000_000 }), "new");
    expect(at50.surcharge).toBe(0);
    const above = calculateTax(input(0, { otherIncome: 5_010_000 }), "new");
    const taxAbove = above.slabTax;
    // Without relief surcharge would be 10% of ~13.3 lakh; with relief, ≤ 10,000 − 3,000.
    expect(above.surcharge).toBeLessThan(taxAbove * 0.1);
    expect(above.slabTax + above.surcharge - at50.slabTax).toBeCloseTo(
      10_000,
      6,
    );
  });

  it("charges the full surcharge well above the threshold", () => {
    const r = calculateTax(input(0, { otherIncome: 8_000_000 }), "new");
    expect(r.surcharge).toBeCloseTo(r.slabTax * 0.1, 6);
  });

  it("caps the new-regime surcharge at 25%", () => {
    const r = calculateTax(input(0, { otherIncome: 100_000_000 }), "new");
    expect(r.surcharge).toBeCloseTo(r.slabTax * 0.25, 6);
    const old = calculateTax(input(0, { otherIncome: 100_000_000 }), "old");
    expect(old.surcharge).toBeCloseTo(old.slabTax * 0.37, 6);
  });
});

describe("compareRegimes", () => {
  it("prefers the new regime with few deductions", () => {
    const r = compareRegimes(input(1_500_000));
    expect(r.better).toBe("new");
    expect(r.savings).toBe(r.oldRegime.totalTax - r.newRegime.totalTax);
  });

  it("can prefer the old regime with large deductions", () => {
    const d = {
      ...noDeductions,
      section80C: 150_000,
      section80D: 50_000,
      section80CCD1B: 50_000,
      homeLoanInterest: 200_000,
      hraExemption: 300_000,
    };
    const r = compareRegimes(input(1_800_000, { deductions: d }));
    expect(r.better).toBe("old");
  });

  it("rejects empty or negative income", () => {
    expect(() => compareRegimes(input(0))).toThrow("Enter your salary");
    expect(() => compareRegimes(input(-1))).toThrow("negative");
  });
});

describe("hraExemption", () => {
  it("takes the least of the three limits", () => {
    const r = hraExemption({
      basic: 600_000,
      hra: 240_000,
      rent: 300_000,
      metro: true,
    });
    // rent − 10% basic = 2,40,000; 50% basic = 3,00,000; HRA = 2,40,000.
    expect(r.exemption).toBe(240_000);
    const nonMetro = hraExemption({
      basic: 600_000,
      hra: 300_000,
      rent: 360_000,
      metro: false,
    });
    expect(nonMetro.exemption).toBe(240_000); // 40% of basic
    expect(nonMetro.taxable).toBe(60_000);
  });

  it("gives no exemption when rent is under 10% of basic", () => {
    expect(
      hraExemption({ basic: 600_000, hra: 100_000, rent: 50_000, metro: true })
        .exemption,
    ).toBe(0);
  });
});

describe("rules", () => {
  it("describes the current financial year", () => {
    expect(TAX_RULES.label).toBe("FY 2026-27");
    expect(rulesExpired("2027-03-31")).toBe(false);
    expect(rulesExpired("2027-04-01")).toBe(true);
  });
});
