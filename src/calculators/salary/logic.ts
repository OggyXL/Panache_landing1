import {
  calculateTax,
  hraExemption,
  noDeductions,
  type TaxResult,
} from "../income-tax/logic";
import { TAX_RULES, type Regime } from "../income-tax/rules";

/**
 * Statutory EPF wage ceiling per month: ₹25,000 from 17 September 2026
 * (S.O. 5109(E), Code on Social Security, 2020; previously ₹15,000).
 */
export const EPF_WAGE_CEILING = 25_000;
export const EPF_RATE = 12;
/** Gratuity provision commonly built into CTC: 15/26 ÷ 12 ≈ 4.81% of basic. */
export const GRATUITY_RATE = 4.81;

export type PfMode = "full" | "ceiling" | "none";

export interface InHandInput {
  /** Annual cost to company. */
  ctc: number;
  /** Basic salary as % of CTC. */
  basicPercent: number;
  /** HRA as % of basic. */
  hraPercent: number;
  pf: PfMode;
  /** Gratuity provision is part of CTC. */
  gratuityInCtc: boolean;
  /** Professional tax per year (state-specific; 0 if none). */
  professionalTax: number;
  /** Rent paid per month (for HRA exemption, old regime). */
  monthlyRent: number;
  metro: boolean;
  regime: Regime;
  /** Extra old-regime 80C investments beyond employee PF. */
  extra80C: number;
}

export interface InHandResult {
  basic: number;
  hra: number;
  employerPf: number;
  gratuity: number;
  grossSalary: number;
  specialAllowance: number;
  employeePf: number;
  professionalTax: number;
  hraExempt: number;
  tax: TaxResult;
  annualInHand: number;
  monthlyInHand: number;
}

export function inHandSalary(input: InHandInput): InHandResult {
  const { ctc, basicPercent, hraPercent } = input;
  if (!(ctc > 0)) throw new Error("CTC must be greater than 0");
  if (basicPercent < 10 || basicPercent > 100)
    throw new Error("Basic salary must be between 10% and 100% of CTC");
  if (hraPercent < 0 || hraPercent > 100)
    throw new Error("HRA must be between 0% and 100% of basic");
  if (input.professionalTax < 0 || input.monthlyRent < 0 || input.extra80C < 0)
    throw new Error("Amounts cannot be negative");

  const basic = (ctc * basicPercent) / 100;
  const pfBase =
    input.pf === "none"
      ? 0
      : input.pf === "ceiling"
        ? Math.min(basic, EPF_WAGE_CEILING * 12)
        : basic;
  const employerPf = (pfBase * EPF_RATE) / 100;
  const gratuity = input.gratuityInCtc ? (basic * GRATUITY_RATE) / 100 : 0;
  const grossSalary = ctc - employerPf - gratuity;
  const hra = (basic * hraPercent) / 100;
  const specialAllowance = grossSalary - basic - hra;
  if (specialAllowance < 0)
    throw new Error(
      "Basic + HRA + employer contributions exceed the CTC; lower the basic or HRA percentage",
    );
  const employeePf = employerPf;
  const professionalTax = Math.min(input.professionalTax, grossSalary);

  const rentAnnual = input.monthlyRent * 12;
  const hraExempt =
    input.regime === "old" && rentAnnual > 0 && hra > 0
      ? hraExemption({ basic, hra, rent: rentAnnual, metro: input.metro })
          .exemption
      : 0;

  const tax = calculateTax(
    {
      salary: grossSalary,
      otherIncome: 0,
      age: "below60",
      deductions: {
        ...noDeductions,
        section80C: Math.min(
          employeePf + input.extra80C,
          TAX_RULES.limits.section80C,
        ),
        hraExemption: hraExempt,
        professionalTax,
      },
    },
    input.regime,
  );

  const annualInHand =
    grossSalary - employeePf - professionalTax - tax.totalTax;
  return {
    basic,
    hra,
    employerPf,
    gratuity,
    grossSalary,
    specialAllowance,
    employeePf,
    professionalTax,
    hraExempt,
    tax,
    annualInHand,
    monthlyInHand: annualInHand / 12,
  };
}

export type PayPeriod = "hour" | "day" | "week" | "month" | "year";

export const payPeriods: { value: PayPeriod; label: string }[] = [
  { value: "hour", label: "Hourly" },
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

/** Convert pay between periods assuming a fixed working pattern. */
export function convertPay({
  amount,
  period,
  hoursPerDay,
  daysPerWeek,
}: {
  amount: number;
  period: PayPeriod;
  hoursPerDay: number;
  daysPerWeek: number;
}): Record<PayPeriod, number> {
  if (!(amount > 0)) throw new Error("Salary must be greater than 0");
  if (!(hoursPerDay > 0) || hoursPerDay > 24)
    throw new Error("Hours per day must be between 0 and 24");
  if (!(daysPerWeek > 0) || daysPerWeek > 7)
    throw new Error("Days per week must be between 0 and 7");
  const weeksPerYear = 52;
  const perYear: Record<PayPeriod, number> = {
    hour: hoursPerDay * daysPerWeek * weeksPerYear,
    day: daysPerWeek * weeksPerYear,
    week: weeksPerYear,
    month: 12,
    year: 1,
  };
  const yearly = amount * perYear[period];
  return {
    hour: yearly / perYear.hour,
    day: yearly / perYear.day,
    week: yearly / perYear.week,
    month: yearly / 12,
    year: yearly,
  };
}
