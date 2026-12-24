import { describe, expect, it } from "vitest";
import {
  cagr,
  costFromPercent,
  discount,
  discountPercent,
  employerSplit,
  epf,
  futureCost,
  futureFromCagr,
  gratuity,
  leaveEncashment,
  loanEligibility,
  parsePercentList,
  ppf,
  presentValue,
  professionalTax,
  profitLoss,
  roi,
  sellingFromPercent,
  successiveDiscounts,
  tds,
} from "./logic";

describe("loan eligibility", () => {
  const base = {
    monthlyIncome: 100000,
    existingEmi: 10000,
    foir: 50,
    annualRate: 0,
    months: 120,
  };

  it("caps EMI at FOIR minus existing EMIs", () => {
    const r = loanEligibility(base);
    expect(r.maxEmi).toBe(40000);
    // 0% interest: loan = EMI × months.
    expect(r.maxLoan).toBe(4800000);
  });

  it("discounts EMIs at the loan rate", () => {
    // Annuity factor for 12 months at 1% a month = 11.25508
    const r = loanEligibility({
      monthlyIncome: 20000,
      existingEmi: 0,
      foir: 50,
      annualRate: 12,
      months: 12,
    });
    expect(r.maxLoan).toBeCloseTo(112550.77, 1);
    expect(r.totalInterest).toBeCloseTo(120000 - 112550.77, 1);
  });

  it("returns zero when existing EMIs use up the allowance", () => {
    const r = loanEligibility({ ...base, existingEmi: 60000 });
    expect(r.maxEmi).toBe(0);
    expect(r.maxLoan).toBe(0);
  });

  it("rejects invalid input", () => {
    expect(() => loanEligibility({ ...base, monthlyIncome: 0 })).toThrow(
      "Monthly income",
    );
    expect(() => loanEligibility({ ...base, foir: 120 })).toThrow("FOIR");
    expect(() => loanEligibility({ ...base, months: 1.5 })).toThrow("Tenure");
    expect(() => loanEligibility({ ...base, annualRate: -1 })).toThrow(
      "negative",
    );
  });
});

describe("PPF", () => {
  it("matches the annuity-due formula for 15 years at 7.1%", () => {
    const r = ppf({
      yearlyDeposit: 150000,
      annualRate: 7.1,
      extensions: 0,
      depositDuringExtension: true,
    });
    // 1,50,000 × ((1.071¹⁵ − 1) ÷ 0.071) × 1.071 = 40,68,209.22
    expect(r.maturity).toBeCloseTo(4068209.22, 1);
    expect(r.invested).toBe(2250000);
    expect(r.schedule).toHaveLength(15);
  });

  it("handles 0% and extensions without deposits", () => {
    const r = ppf({
      yearlyDeposit: 1000,
      annualRate: 0,
      extensions: 1,
      depositDuringExtension: false,
    });
    expect(r.years).toBe(20);
    expect(r.invested).toBe(15000);
    expect(r.maturity).toBe(15000);
  });

  it("grows the balance during an extension without deposits", () => {
    const r = ppf({
      yearlyDeposit: 1000,
      annualRate: 10,
      extensions: 1,
      depositDuringExtension: false,
    });
    const at15 = r.schedule[14].balance;
    expect(r.maturity).toBeCloseTo(at15 * 1.1 ** 5, 6);
  });

  it("enforces deposit limits", () => {
    const base = {
      annualRate: 7.1,
      extensions: 0,
      depositDuringExtension: true,
    };
    expect(() => ppf({ ...base, yearlyDeposit: 499 })).toThrow("₹500");
    expect(() => ppf({ ...base, yearlyDeposit: 150001 })).toThrow("₹1,50,000");
    expect(() =>
      ppf({ ...base, yearlyDeposit: 1000, extensions: 1.5 }),
    ).toThrow("Extensions");
  });
});

describe("discount", () => {
  it("single and successive discounts", () => {
    expect(discount(2000, 25)).toEqual({ saved: 500, final: 1500 });
    const s = successiveDiscounts(1000, [10, 20]);
    expect(s.final).toBeCloseTo(720, 9);
    expect(s.effectivePercent).toBeCloseTo(28, 9);
    expect(discount(0, 50).final).toBe(0);
  });

  it("finds the discount percentage", () => {
    expect(discountPercent(800, 600).percent).toBe(25);
    expect(() => discountPercent(500, 600)).toThrow("more than the original");
  });

  it("parses discount lists", () => {
    expect(parsePercentList("10%, 20% 5")).toEqual([10, 20, 5]);
    expect(() => parsePercentList("10, abc")).toThrow('"abc"');
    expect(() => successiveDiscounts(100, [120])).toThrow("between 0%");
    expect(() => successiveDiscounts(100, [])).toThrow("at least one");
  });
});

describe("profit and loss", () => {
  it("profit and loss amounts", () => {
    expect(profitLoss(800, 1000).amount).toBe(200);
    expect(profitLoss(800, 1000).percent).toBe(25);
    expect(profitLoss(800, 1000).marginOnSale).toBe(20);
    expect(profitLoss(500, 450).percent).toBe(-10);
    expect(profitLoss(500, 0).marginOnSale).toBeUndefined();
  });

  it("prices from a percentage", () => {
    expect(sellingFromPercent(500, 20)).toBe(600);
    expect(sellingFromPercent(500, -10)).toBe(450);
    expect(costFromPercent(600, 20)).toBeCloseTo(500, 9);
    expect(costFromPercent(450, -10)).toBeCloseTo(500, 9);
    expect(() => profitLoss(0, 10)).toThrow("Cost price");
    expect(() => costFromPercent(100, -100)).toThrow("less than 100%");
  });
});

describe("EPF", () => {
  it("splits the employer share with the EPS cap", () => {
    const s = employerSplit(20000, 15000, true);
    expect(s.total).toBe(2400);
    expect(s.eps).toBeCloseTo(1249.5, 9);
    expect(s.epf).toBeCloseTo(1150.5, 9);
    const capped = employerSplit(40000, 25000, false);
    expect(capped.total).toBe(3000);
    expect(capped.eps).toBeCloseTo(2082.5, 9);
  });

  it("accrues monthly interest credited yearly", () => {
    const r = epf({
      monthlyWage: 10000,
      currentAge: 30,
      retirementAge: 31,
      openingBalance: 0,
      salaryGrowth: 0,
      annualRate: 12,
      employeePercent: 12,
      employerOnFullWage: true,
      wageCeiling: 25000,
    });
    // Monthly in: 1,200 + (1,200 − 833) = 1,567. Interest = 1% × 1,567 × (1+…+12) = 1,222.26
    expect(r.corpus).toBeCloseTo(18804 + 1222.26, 2);
    expect(r.totalEps).toBeCloseTo(9996, 6);
  });

  it("rejects invalid ages and rates", () => {
    const base = {
      monthlyWage: 10000,
      currentAge: 30,
      retirementAge: 58,
      openingBalance: 0,
      salaryGrowth: 5,
      annualRate: 8.25,
      employeePercent: 12,
      employerOnFullWage: true,
      wageCeiling: 25000,
    };
    expect(() => epf({ ...base, retirementAge: 30 })).toThrow("Retirement");
    expect(() => epf({ ...base, retirementAge: 61 })).toThrow("at most 60");
    expect(() => epf({ ...base, monthlyWage: 0 })).toThrow("basic");
    expect(() => epf({ ...base, annualRate: 21 })).toThrow("at most 20%");
    expect(epf(base).years).toBe(28);
  });
});

describe("gratuity", () => {
  const base = {
    monthlySalary: 50000,
    years: 10,
    months: 7,
    days: 0,
    covered: true,
    exemptLimit: 2000000,
    situation: "regular" as const,
  };

  it("covered employees: 15/26 with part-years over six months rounded up", () => {
    const r = gratuity(base);
    expect(r.countedYears).toBe(11);
    expect(r.amount).toBeCloseTo((50000 * 15 * 11) / 26, 6); // 3,17,307.69
    expect(r.taxable).toBe(0);
  });

  it("exactly six months is not rounded; six months and a day is", () => {
    expect(gratuity({ ...base, months: 6 }).countedYears).toBe(10);
    expect(gratuity({ ...base, months: 6, days: 1 }).countedYears).toBe(11);
  });

  it("not covered: 15/30 on completed years only", () => {
    const r = gratuity({ ...base, covered: false });
    expect(r.countedYears).toBe(10);
    expect(r.amount).toBe(250000);
  });

  it("applies the exemption limit", () => {
    const r = gratuity({
      ...base,
      monthlySalary: 200000,
      years: 30,
      months: 0,
    });
    expect(r.amount).toBeCloseTo(3461538.46, 1);
    expect(r.exempt).toBe(2000000);
    expect(r.taxable).toBeCloseTo(1461538.46, 1);
  });

  it("checks eligibility", () => {
    expect(gratuity({ ...base, years: 4 }).eligible).toBe(false);
    expect(gratuity({ ...base, years: 4 }).amount).toBe(0);
    expect(
      gratuity({ ...base, years: 1, situation: "fixed-term" }).eligible,
    ).toBe(true);
    expect(gratuity({ ...base, years: 0, situation: "death" }).eligible).toBe(
      true,
    );
    expect(() => gratuity({ ...base, months: 12 })).toThrow("Months");
  });
});

describe("professional tax", () => {
  it("Maharashtra with the February top-up and women's exemption", () => {
    const r = professionalTax("maharashtra", 30000);
    expect(r.monthly).toBe(200);
    expect(r.february).toBe(300);
    expect(r.annual).toBe(2500);
    expect(professionalTax("maharashtra", 20000, true).annual).toBe(0);
    expect(professionalTax("maharashtra", 9000).annual).toBe(2100);
    expect(professionalTax("maharashtra", 7500).annual).toBe(0);
  });

  it("Karnataka threshold at ₹25,000", () => {
    expect(professionalTax("karnataka", 24999).annual).toBe(0);
    expect(professionalTax("karnataka", 25000).annual).toBe(2500);
  });

  it("other states", () => {
    expect(professionalTax("west-bengal", 30000).annual).toBe(1800);
    expect(professionalTax("gujarat", 12000).annual).toBe(2400);
    expect(professionalTax("gujarat", 11999).annual).toBe(0);
    expect(professionalTax("andhra-pradesh", 18000).annual).toBe(1800);
    expect(professionalTax("telangana", 25000).annual).toBe(2400);
    // MP: annual ₹3,60,000 falls in the ₹2,000 slab.
    expect(professionalTax("madhya-pradesh", 30000).annual).toBe(2000);
  });

  it("Tamil Nadu is half-yearly", () => {
    const high = professionalTax("tamil-nadu", 50000);
    expect(high.halfYearly).toBe(1250);
    expect(high.annual).toBe(2500);
    // ₹4,000 × 6 = ₹24,000 → ₹180 per half-year.
    expect(professionalTax("tamil-nadu", 4000).annual).toBe(360);
  });

  it("rejects bad input", () => {
    expect(() => professionalTax("atlantis", 1000)).toThrow("state");
    expect(() => professionalTax("karnataka", -1)).toThrow("negative");
  });
});

describe("TDS", () => {
  it("professional fees above and below the threshold", () => {
    expect(
      tds({ sectionId: "194j-professional", amount: 60000, hasPan: true }).tds,
    ).toBe(6000);
    expect(
      tds({ sectionId: "194j-professional", amount: 40000, hasPan: true }).tds,
    ).toBe(0);
    // No PAN: 20%.
    expect(
      tds({ sectionId: "194j-professional", amount: 60000, hasPan: false }).tds,
    ).toBe(12000);
  });

  it("contractor single and aggregate tests", () => {
    expect(
      tds({
        sectionId: "194c-individual",
        amount: 25000,
        fyTotal: 90000,
        hasPan: true,
      }).applies,
    ).toBe(false);
    expect(
      tds({ sectionId: "194c-individual", amount: 35000, hasPan: true }).tds,
    ).toBe(350);
    expect(
      tds({
        sectionId: "194c-other",
        amount: 20000,
        fyTotal: 120000,
        hasPan: true,
      }).tds,
    ).toBe(400);
  });

  it("purchase of goods only on the excess over ₹50 lakh", () => {
    const r = tds({
      sectionId: "194q",
      amount: 500000,
      fyTotal: 5200000,
      hasPan: true,
    });
    expect(r.taxableAmount).toBe(200000);
    expect(r.tds).toBeCloseTo(200, 9);
    const noPan = tds({
      sectionId: "194q",
      amount: 500000,
      fyTotal: 5200000,
      hasPan: false,
    });
    expect(noPan.tds).toBe(10000);
  });

  it("rent per month and e-commerce", () => {
    expect(
      tds({ sectionId: "194i-building", amount: 60000, hasPan: true }).tds,
    ).toBe(6000);
    expect(
      tds({ sectionId: "194i-building", amount: 50000, hasPan: true }).tds,
    ).toBe(0);
    expect(tds({ sectionId: "194o", amount: 400000, hasPan: true }).tds).toBe(
      0,
    );
    expect(tds({ sectionId: "194o", amount: 400000, hasPan: false }).tds).toBe(
      20000,
    );
    expect(
      tds({ sectionId: "194j-director", amount: 1000, hasPan: true }).tds,
    ).toBe(100);
  });

  it("validates", () => {
    expect(() => tds({ sectionId: "194z", amount: 1, hasPan: true })).toThrow(
      "payment type",
    );
    expect(() => tds({ sectionId: "194h", amount: 0, hasPan: true })).toThrow(
      "greater than 0",
    );
    expect(() =>
      tds({ sectionId: "194h", amount: 100, fyTotal: 50, hasPan: true }),
    ).toThrow("cannot be smaller");
  });
});

describe("leave encashment", () => {
  const base = {
    monthlySalary: 60000,
    leaveDays: 100,
    divisor: 30,
    years: 10,
    exemptLimit: 2500000,
    government: false,
  };

  it("amount and exemption", () => {
    const r = leaveEncashment(base);
    expect(r.amount).toBe(200000);
    expect(r.exempt).toBe(200000);
    expect(r.taxable).toBe(0);
    expect(leaveEncashment({ ...base, divisor: 26 }).amount).toBeCloseTo(
      230769.23,
      1,
    );
  });

  it("caps at ₹25 lakh", () => {
    const r = leaveEncashment({
      ...base,
      monthlySalary: 300000,
      leaveDays: 300,
      years: 20,
    });
    expect(r.amount).toBe(3000000);
    expect(r.exempt).toBe(2500000);
    expect(r.taxable).toBe(500000);
  });

  it("government employees are fully exempt; validation", () => {
    expect(leaveEncashment({ ...base, government: true }).taxable).toBe(0);
    expect(() => leaveEncashment({ ...base, leaveDays: 0 })).toThrow(
      "Leave days",
    );
    expect(() => leaveEncashment({ ...base, divisor: 31 })).toThrow("30 or 26");
  });
});

describe("inflation, CAGR and ROI", () => {
  it("inflation", () => {
    expect(futureCost(100000, 6, 10)).toBeCloseTo(179084.77, 1);
    expect(presentValue(100000, 6, 10)).toBeCloseTo(55839.48, 1);
    expect(futureCost(500, 0, 5)).toBe(500);
    expect(() => futureCost(100, 6, 0)).toThrow("Years");
  });

  it("CAGR both ways", () => {
    expect(cagr(100, 200, 5)).toBeCloseTo(14.8698, 3);
    expect(cagr(200, 100, 1)).toBeCloseTo(-50, 9);
    expect(futureFromCagr(100, 10, 2)).toBeCloseTo(121, 9);
    expect(futureFromCagr(1e7, 12, 10)).toBeCloseTo(31058482.07, 0);
    expect(() => cagr(0, 100, 2)).toThrow("Starting value");
  });

  it("ROI", () => {
    const r = roi(1000, 1500, 2);
    expect(r.simple).toBe(50);
    expect(r.annualised).toBeCloseTo(22.4745, 3);
    expect(roi(1000, 800).simple).toBe(-20);
    expect(roi(1000, 800).annualised).toBeUndefined();
    expect(() => roi(0, 100)).toThrow("invested");
  });
});
