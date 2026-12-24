import { describe, expect, it } from "vitest";
import { fixedDeposit, recurringDeposit } from "./deposits/logic";
import { lumpsum, sip } from "./investment/logic";
import { convertPay, inHandSalary, type InHandInput } from "./salary/logic";

/**
 * Logic functions are the last line of defence: forms validate first, but
 * the functions must refuse impossible inputs with a readable message
 * instead of returning nonsense.
 */
describe("finance input guards", () => {
  const fd = {
    principal: 100000,
    annualRate: 7,
    years: 1,
    months: 0,
    days: 0,
    compounding: 4 as const,
  };

  it("fixed deposit", () => {
    expect(() => fixedDeposit({ ...fd, principal: 0 })).toThrow(
      "Deposit amount must be greater than 0",
    );
    expect(() => fixedDeposit({ ...fd, annualRate: 51 })).toThrow(
      "between 0% and 50%",
    );
    expect(() => fixedDeposit({ ...fd, months: 1.5 })).toThrow(
      "Months must be a whole number",
    );
    expect(() => fixedDeposit({ ...fd, days: -1 })).toThrow(
      "Days must be a whole number",
    );
  });

  it("recurring deposit", () => {
    const rd = { monthly: 5000, annualRate: 7, months: 12 };
    expect(() => recurringDeposit({ ...rd, monthly: -1 })).toThrow(
      "Monthly deposit must be greater than 0",
    );
    expect(() => recurringDeposit({ ...rd, annualRate: -1 })).toThrow(
      "between 0% and 50%",
    );
    expect(() => recurringDeposit({ ...rd, months: 0 })).toThrow(
      "at least 1 month",
    );
    expect(() => recurringDeposit({ ...rd, months: 121 })).toThrow(
      "at most 120 months",
    );
  });

  it("SIP and lumpsum", () => {
    expect(() => sip({ monthly: 1000, annualReturn: -60, years: 5 })).toThrow(
      "at least −50%",
    );
    expect(() => sip({ monthly: 1000, annualReturn: 120, years: 5 })).toThrow(
      "at most 100%",
    );
    expect(() => sip({ monthly: 1000, annualReturn: 12, years: 2.5 })).toThrow(
      "whole number of years",
    );
    expect(() =>
      sip({ monthly: 1000, annualReturn: 12, years: 5, stepUp: 101 }),
    ).toThrow("step-up");
    expect(() => lumpsum({ amount: 0, annualReturn: 12, years: 5 })).toThrow(
      "Investment amount must be greater than 0",
    );
  });

  it("salary", () => {
    const base: InHandInput = {
      ctc: 1200000,
      basicPercent: 50,
      hraPercent: 50,
      pf: "full",
      gratuityInCtc: false,
      professionalTax: 2500,
      monthlyRent: 0,
      metro: true,
      regime: "new",
      extra80C: 0,
    };
    expect(() => inHandSalary({ ...base, ctc: 0 })).toThrow("CTC");
    expect(() => inHandSalary({ ...base, basicPercent: 5 })).toThrow(
      "Basic salary",
    );
    expect(() => inHandSalary({ ...base, hraPercent: 101 })).toThrow("HRA");
    expect(() => inHandSalary({ ...base, monthlyRent: -1 })).toThrow(
      "cannot be negative",
    );

    const pay = { amount: 50000, period: "month" as const };
    expect(() =>
      convertPay({ ...pay, hoursPerDay: 25, daysPerWeek: 5 }),
    ).toThrow("Hours per day");
    expect(() =>
      convertPay({ ...pay, hoursPerDay: 8, daysPerWeek: 0 }),
    ).toThrow("Days per week");
    expect(() =>
      convertPay({ amount: 0, period: "year", hoursPerDay: 8, daysPerWeek: 5 }),
    ).toThrow("Salary must be greater than 0");
  });
});
