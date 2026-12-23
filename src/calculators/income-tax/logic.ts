import { TAX_RULES, type AgeGroup, type Regime, type Slab } from "./rules";

export interface SlabRow {
  from: number;
  to: number;
  rate: number;
  income: number;
  tax: number;
}

export interface Deductions {
  /** 80C investments (PPF, ELSS, EPF, LIC, principal repayment …). */
  section80C: number;
  /** 80D health insurance premiums. */
  section80D: number;
  /** 80CCD(1B) additional NPS contribution. */
  section80CCD1B: number;
  /** Interest on a self-occupied home loan, section 24(b). */
  homeLoanInterest: number;
  /** HRA exemption (compute with the HRA calculator). */
  hraExemption: number;
  /** Professional tax paid (deductible from salary in the old regime). */
  professionalTax: number;
  /** Any other old-regime deductions (80E, 80G, 80TTA …). */
  other: number;
  /** Employer NPS contribution, 80CCD(2) — allowed in both regimes. */
  employerNps: number;
}

export const noDeductions: Deductions = {
  section80C: 0,
  section80D: 0,
  section80CCD1B: 0,
  homeLoanInterest: 0,
  hraExemption: 0,
  professionalTax: 0,
  other: 0,
  employerNps: 0,
};

export interface TaxInput {
  /** Gross annual salary or pension (before standard deduction). */
  salary: number;
  /** Other income taxed at slab rates (interest, rent after 30%, …). */
  otherIncome: number;
  age: AgeGroup;
  deductions: Deductions;
}

export interface TaxResult {
  regime: Regime;
  grossIncome: number;
  standardDeduction: number;
  /** Deductions allowed in this regime (excluding standard deduction). */
  deductions: number;
  taxableIncome: number;
  slabs: SlabRow[];
  slabTax: number;
  rebate: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  steps: string[];
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);

export function slabTax(income: number, slabs: Slab[]) {
  const rows: SlabRow[] = [];
  let from = 0;
  let total = 0;
  for (const slab of slabs) {
    const portion = Math.max(0, Math.min(income, slab.upTo) - from);
    const tax = (portion * slab.rate) / 100;
    rows.push({ from, to: slab.upTo, rate: slab.rate, income: portion, tax });
    total += tax;
    from = slab.upTo;
  }
  return { rows, total };
}

/**
 * Surcharge with marginal relief: the extra tax caused by crossing a
 * threshold may not exceed the extra income above that threshold.
 */
function surchargeWithRelief(
  income: number,
  taxAt: (income: number) => number,
  cap: number,
) {
  const rules = TAX_RULES.surcharge
    .map((s) => ({ ...s, rate: Math.min(s.rate, cap) }))
    .filter((s, i, all) => i === all.length - 1 || s.rate !== all[i + 1].rate);
  const band = rules.find((s) => income > s.above);
  if (!band) return 0;
  const tax = taxAt(income);
  const surcharge = (tax * band.rate) / 100;
  // Tax + surcharge exactly at the threshold.
  const lower = rules.find((s) => band.above > s.above);
  const taxAtThreshold = taxAt(band.above);
  const atThreshold = taxAtThreshold * (1 + (lower ? lower.rate : 0) / 100);
  const maxAllowed = atThreshold + (income - band.above);
  return Math.max(0, Math.min(surcharge, maxAllowed - tax));
}

function nonNegative(n: number) {
  return Math.max(0, n);
}

export function validateTaxInput({
  salary,
  otherIncome,
  deductions,
}: TaxInput) {
  if (salary < 0 || otherIncome < 0)
    throw new Error("Income cannot be negative");
  if (salary + otherIncome <= 0)
    throw new Error("Enter your salary or other income");
  for (const value of Object.values(deductions)) {
    if (value < 0) throw new Error("Deductions cannot be negative");
  }
}

export function calculateTax(input: TaxInput, regime: Regime): TaxResult {
  validateTaxInput(input);
  const { salary, otherIncome, age, deductions: d } = input;
  const { limits } = TAX_RULES;
  const isNew = regime === "new";
  const grossIncome = salary + otherIncome;
  const steps: string[] = [`Gross income = ₹${fmt(grossIncome)}`];

  const standardDeduction = Math.min(
    salary,
    isNew
      ? TAX_RULES.newRegime.standardDeduction
      : TAX_RULES.oldRegime.standardDeduction,
  );
  if (standardDeduction > 0)
    steps.push(`Standard deduction on salary = ₹${fmt(standardDeduction)}`);

  let deductions = d.employerNps;
  if (!isNew) {
    const professionalTax = Math.min(d.professionalTax, salary);
    deductions +=
      Math.min(d.section80C, limits.section80C) +
      Math.min(d.section80D, limits.section80D) +
      Math.min(d.section80CCD1B, limits.section80CCD1B) +
      Math.min(d.homeLoanInterest, limits.homeLoanInterest) +
      d.hraExemption +
      professionalTax +
      d.other;
  }
  if (deductions > 0)
    steps.push(`Deductions and exemptions allowed = ₹${fmt(deductions)}`);

  const taxableIncome = nonNegative(
    grossIncome - standardDeduction - deductions,
  );
  steps.push(`Taxable income = ₹${fmt(taxableIncome)}`);

  const slabs = isNew
    ? TAX_RULES.newRegime.slabs
    : TAX_RULES.oldRegime.slabs[age];
  const { rows, total } = slabTax(taxableIncome, slabs);
  steps.push(`Tax on slabs = ₹${fmt(total)}`);

  // Section 87A rebate (new regime includes marginal relief above the limit).
  let rebate = 0;
  const r = isNew ? TAX_RULES.newRegime : TAX_RULES.oldRegime;
  if (taxableIncome <= r.rebateLimit) {
    rebate = Math.min(total, r.maxRebate);
  } else if (isNew) {
    const excess = taxableIncome - r.rebateLimit;
    if (total > excess) rebate = total - excess;
  }
  if (rebate > 0) steps.push(`Rebate under section 87A = ₹${fmt(rebate)}`);
  const afterRebate = total - rebate;

  const taxAt = (income: number) => slabTax(income, slabs).total;
  const surcharge = surchargeWithRelief(
    taxableIncome,
    taxAt,
    isNew ? TAX_RULES.newRegime.surchargeCap : Infinity,
  );
  if (surcharge > 0)
    steps.push(`Surcharge (after marginal relief) = ₹${fmt(surcharge)}`);

  const cess = ((afterRebate + surcharge) * TAX_RULES.cess) / 100;
  if (cess > 0)
    steps.push(
      `Health and education cess at ${TAX_RULES.cess}% = ₹${fmt(cess)}`,
    );

  const totalTax = Math.round(afterRebate + surcharge + cess);
  steps.push(`Total tax payable = ₹${fmt(totalTax)}`);

  return {
    regime,
    grossIncome,
    standardDeduction,
    deductions,
    taxableIncome,
    slabs: rows,
    slabTax: total,
    rebate,
    surcharge,
    cess,
    totalTax,
    effectiveRate: grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0,
    steps,
  };
}

export function compareRegimes(input: TaxInput) {
  const newRegime = calculateTax(input, "new");
  const oldRegime = calculateTax(input, "old");
  const better: Regime | "equal" =
    newRegime.totalTax === oldRegime.totalTax
      ? "equal"
      : newRegime.totalTax < oldRegime.totalTax
        ? "new"
        : "old";
  return {
    newRegime,
    oldRegime,
    better,
    savings: Math.abs(newRegime.totalTax - oldRegime.totalTax),
  };
}

/**
 * HRA exemption (old regime): the least of
 *  1. HRA actually received,
 *  2. rent paid − 10% of (basic + DA),
 *  3. 50% of (basic + DA) in a metro city, else 40%.
 * All amounts annual.
 */
export function hraExemption({
  basic,
  hra,
  rent,
  metro,
}: {
  basic: number;
  hra: number;
  rent: number;
  metro: boolean;
}) {
  if (basic <= 0) throw new Error("Basic salary must be greater than 0");
  if (hra < 0 || rent < 0) throw new Error("Amounts cannot be negative");
  const options = [
    { label: "HRA received", value: hra },
    {
      label: "Rent paid − 10% of basic + DA",
      value: nonNegative(rent - basic * 0.1),
    },
    {
      label: `${metro ? 50 : 40}% of basic + DA`,
      value: basic * (metro ? 0.5 : 0.4),
    },
  ];
  const exemption = Math.min(...options.map((o) => o.value));
  return { exemption, taxable: hra - exemption, options };
}
