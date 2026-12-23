import { describe, expect, it } from "vitest";
import { fixedDeposit, recurringDeposit } from "./logic";

const fd = (over: Partial<Parameters<typeof fixedDeposit>[0]>) =>
  fixedDeposit({
    principal: 100_000,
    annualRate: 7,
    years: 1,
    months: 0,
    days: 0,
    compounding: 4,
    ...over,
  });

describe("fixedDeposit", () => {
  it("compounds quarterly by default", () => {
    // 1,00,000 × (1.0175)^4 = 1,07,185.90
    expect(fd({}).maturity).toBeCloseTo(107_185.9, 1);
  });

  it("supports simple interest and mixed tenures", () => {
    const r = fd({ compounding: 0, years: 0, months: 6 });
    expect(r.interest).toBeCloseTo(3_500, 6);
    expect(fd({ years: 1, months: 6, days: 0 }).tenureYears).toBeCloseTo(
      1.5,
      10,
    );
  });

  it("rejects an empty tenure", () => {
    expect(() => fd({ years: 0 })).toThrow("Tenure must be greater than 0");
    expect(() => fd({ days: 1.5 })).toThrow("whole number");
  });
});

describe("recurringDeposit", () => {
  it("matches the bank formula", () => {
    // Closed form used by banks: M = R[(1+i)^n − 1] / (1 − (1+i)^(−1/3)),
    // i = quarterly rate, n = number of quarters.
    const r = recurringDeposit({ monthly: 5_000, annualRate: 7, months: 12 });
    const i = 0.07 / 4;
    const closedForm = (5_000 * ((1 + i) ** 4 - 1)) / (1 - (1 + i) ** (-1 / 3));
    expect(r.invested).toBe(60_000);
    expect(r.maturity).toBeCloseTo(closedForm, 6);
    expect(r.maturity).toBeCloseTo(62_310.66, 2);
    expect(r.interest).toBeGreaterThan(2_300);
  });

  it("returns the deposits at 0%", () => {
    const r = recurringDeposit({ monthly: 1_000, annualRate: 0, months: 24 });
    expect(r.maturity).toBe(24_000);
  });
});
