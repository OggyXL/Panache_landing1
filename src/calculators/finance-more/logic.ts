/**
 * Pure maths for the extra finance calculators: loan eligibility, PPF, EPF,
 * gratuity, professional tax, TDS, leave encashment, inflation, CAGR, ROI,
 * discounts and profit/loss. No framework code; every function validates
 * its input and throws a readable Error on impossible values.
 */
import { emi } from "../loan/logic";
import {
  PPF_MAX_DEPOSIT,
  PPF_MIN_DEPOSIT,
  PT_ANNUAL_CAP,
  ptStates,
  tdsSections,
  type PtSlab,
  type PtState,
  type TdsSection,
} from "./rules";

function check(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
const finite = (x: number) => Number.isFinite(x);

function checkRate(rate: number, label = "Interest rate", max = 50) {
  check(finite(rate), `${label} must be a number`);
  check(rate >= 0, `${label} cannot be negative`);
  check(rate <= max, `${label} must be at most ${max}%`);
}

// ---------------------------------------------------------------------------
// Loan eligibility
// ---------------------------------------------------------------------------

export interface EligibilityInput {
  monthlyIncome: number;
  existingEmi: number;
  /** Fixed obligation to income ratio, in percent. */
  foir: number;
  annualRate: number;
  months: number;
}

/** Present value of `months` payments of `payment` at a monthly rate. */
export function presentValueOfEmi(
  payment: number,
  annualRate: number,
  months: number,
) {
  const r = annualRate / 12 / 100;
  if (r === 0) return payment * months;
  return (payment * (1 - (1 + r) ** -months)) / r;
}

export function loanEligibility(input: EligibilityInput) {
  const { monthlyIncome, existingEmi, foir, annualRate, months } = input;
  check(monthlyIncome > 0, "Monthly income must be greater than 0");
  check(existingEmi >= 0, "Existing EMIs cannot be negative");
  check(foir > 0 && foir <= 100, "FOIR must be between 0% and 100%");
  checkRate(annualRate);
  check(
    Number.isInteger(months) && months >= 1 && months <= 600,
    "Tenure must be between 1 and 600 months",
  );
  const allowedObligations = (monthlyIncome * foir) / 100;
  const maxEmi = Math.max(0, allowedObligations - existingEmi);
  const maxLoan = presentValueOfEmi(maxEmi, annualRate, months);
  const totalPaid = maxEmi * months;
  return {
    allowedObligations,
    maxEmi,
    maxLoan,
    totalPaid,
    totalInterest: totalPaid - maxLoan,
    /** EMI per ₹1 lakh, for the steps. */
    emiPerLakh: emi(100000, annualRate, months),
  };
}

// ---------------------------------------------------------------------------
// PPF
// ---------------------------------------------------------------------------

export interface PpfInput {
  yearlyDeposit: number;
  annualRate: number;
  /** Number of 5-year extensions after the 15-year term (0–10). */
  extensions: number;
  /** Keep depositing during extensions. */
  depositDuringExtension: boolean;
}

export interface PpfYear {
  year: number;
  deposit: number;
  interest: number;
  balance: number;
}

/**
 * Deposits made at the start of each financial year (before 5 April) earn
 * interest for the whole year; interest compounds annually.
 */
export function ppf(input: PpfInput) {
  const { yearlyDeposit, annualRate, extensions, depositDuringExtension } =
    input;
  check(
    yearlyDeposit >= PPF_MIN_DEPOSIT && yearlyDeposit <= PPF_MAX_DEPOSIT,
    "Yearly deposit must be between ₹500 and ₹1,50,000",
  );
  checkRate(annualRate, "Interest rate", 20);
  check(
    Number.isInteger(extensions) && extensions >= 0 && extensions <= 10,
    "Extensions must be a whole number from 0 to 10",
  );
  const years = 15 + 5 * extensions;
  const r = annualRate / 100;
  let balance = 0;
  let invested = 0;
  const schedule: PpfYear[] = [];
  for (let year = 1; year <= years; year++) {
    const deposit = year <= 15 || depositDuringExtension ? yearlyDeposit : 0;
    invested += deposit;
    const interest = (balance + deposit) * r;
    balance += deposit + interest;
    schedule.push({ year, deposit, interest, balance });
  }
  return {
    years,
    invested,
    maturity: balance,
    interest: balance - invested,
    schedule,
  };
}

// ---------------------------------------------------------------------------
// Discount
// ---------------------------------------------------------------------------

export function discount(price: number, percent: number) {
  check(price >= 0, "Price cannot be negative");
  check(percent >= 0 && percent <= 100, "Discount must be between 0% and 100%");
  const saved = (price * percent) / 100;
  return { saved, final: price - saved };
}

/** Successive discounts: final = price × Π(1 − dᵢ). */
export function successiveDiscounts(price: number, percents: number[]) {
  check(price >= 0, "Price cannot be negative");
  check(percents.length >= 1, "Enter at least one discount");
  check(percents.length <= 10, "Enter at most 10 discounts");
  let current = price;
  const stages = percents.map((p) => {
    check(
      finite(p) && p >= 0 && p <= 100,
      "Each discount must be between 0% and 100%",
    );
    const off = (current * p) / 100;
    const before = current;
    current -= off;
    return { percent: p, before, off, after: current };
  });
  const factor = percents.reduce((f, p) => f * (1 - p / 100), 1);
  return {
    final: current,
    saved: price - current,
    effectivePercent: (1 - factor) * 100,
    stages,
  };
}

/** Parse "10, 20, 5" or "10% 20%" into numbers. */
export function parsePercentList(text: string): number[] {
  const tokens = text
    .replace(/%/g, " ")
    .split(/[\s,;+]+/)
    .filter(Boolean);
  return tokens.map((t) => {
    const n = Number(t);
    check(finite(n), `"${t}" is not a number`);
    return n;
  });
}

export function discountPercent(original: number, sale: number) {
  check(original > 0, "Original price must be greater than 0");
  check(sale >= 0, "Sale price cannot be negative");
  check(sale <= original, "Sale price cannot be more than the original price");
  return {
    saved: original - sale,
    percent: ((original - sale) / original) * 100,
  };
}

// ---------------------------------------------------------------------------
// Profit and loss
// ---------------------------------------------------------------------------

export function profitLoss(cost: number, selling: number) {
  check(cost > 0, "Cost price must be greater than 0");
  check(selling >= 0, "Selling price cannot be negative");
  const amount = selling - cost;
  return {
    amount,
    percent: (amount / cost) * 100,
    /** Margin on selling price; undefined when the selling price is 0. */
    marginOnSale: selling > 0 ? (amount / selling) * 100 : undefined,
  };
}

/** Selling price from cost and a profit % (negative for a loss). */
export function sellingFromPercent(cost: number, percent: number) {
  check(cost > 0, "Cost price must be greater than 0");
  check(percent >= -100, "A loss cannot be more than 100%");
  return cost * (1 + percent / 100);
}

/** Cost price from selling price and a profit % (negative for a loss). */
export function costFromPercent(selling: number, percent: number) {
  check(selling > 0, "Selling price must be greater than 0");
  check(percent > -100, "A loss must be less than 100%");
  return selling / (1 + percent / 100);
}

// ---------------------------------------------------------------------------
// EPF
// ---------------------------------------------------------------------------

export interface EpfInput {
  /** Monthly basic pay + DA. */
  monthlyWage: number;
  currentAge: number;
  retirementAge: number;
  openingBalance: number;
  /** Yearly salary growth, percent. */
  salaryGrowth: number;
  annualRate: number;
  /** Employee share, percent of wage (12% statutory; more is VPF). */
  employeePercent: number;
  /** Employer contributes on the full wage, or only up to the ceiling. */
  employerOnFullWage: boolean;
  /** EPF/EPS wage ceiling, per month. */
  wageCeiling: number;
}

export interface EpfYear {
  year: number;
  age: number;
  monthlyWage: number;
  employee: number;
  employerEpf: number;
  eps: number;
  interest: number;
  balance: number;
}

/** Monthly employer split: 8.33% of capped wage to EPS, the rest of 12% to EPF. */
export function employerSplit(
  wage: number,
  ceiling: number,
  onFullWage: boolean,
) {
  const capped = Math.min(wage, ceiling);
  const base = onFullWage ? wage : capped;
  const eps = capped * 0.0833;
  const total = base * 0.12;
  return { total, eps, epf: total - eps };
}

/**
 * EPF interest is worked out monthly on the running balance and credited at
 * the end of each financial year (no compounding within the year).
 */
export function epf(input: EpfInput) {
  const {
    monthlyWage,
    currentAge,
    retirementAge,
    openingBalance,
    salaryGrowth,
    annualRate,
    employeePercent,
    employerOnFullWage,
    wageCeiling,
  } = input;
  check(monthlyWage > 0, "Monthly basic + DA must be greater than 0");
  check(
    Number.isInteger(currentAge) && currentAge >= 15 && currentAge < 60,
    "Current age must be a whole number from 15 to 59",
  );
  check(
    Number.isInteger(retirementAge) &&
      retirementAge > currentAge &&
      retirementAge <= 60,
    "Retirement age must be after your current age and at most 60",
  );
  check(openingBalance >= 0, "Current EPF balance cannot be negative");
  check(
    salaryGrowth >= 0 && salaryGrowth <= 30,
    "Salary growth must be between 0% and 30%",
  );
  checkRate(annualRate, "Interest rate", 20);
  check(
    employeePercent >= 0 && employeePercent <= 100,
    "Employee contribution must be between 0% and 100%",
  );
  check(wageCeiling > 0, "Wage ceiling must be greater than 0");

  const monthlyRate = annualRate / 12 / 100;
  let balance = openingBalance;
  let wage = monthlyWage;
  let totalEmployee = 0;
  let totalEmployer = 0;
  let totalEps = 0;
  const schedule: EpfYear[] = [];
  const years = retirementAge - currentAge;
  for (let y = 1; y <= years; y++) {
    const employee = (wage * employeePercent) / 100;
    const split = employerSplit(wage, wageCeiling, employerOnFullWage);
    let running = balance;
    let interest = 0;
    for (let m = 0; m < 12; m++) {
      running += employee + split.epf;
      interest += running * monthlyRate;
    }
    balance = running + interest;
    totalEmployee += employee * 12;
    totalEmployer += split.epf * 12;
    totalEps += split.eps * 12;
    schedule.push({
      year: y,
      age: currentAge + y,
      monthlyWage: wage,
      employee: employee * 12,
      employerEpf: split.epf * 12,
      eps: split.eps * 12,
      interest,
      balance,
    });
    wage *= 1 + salaryGrowth / 100;
  }
  return {
    years,
    corpus: balance,
    totalEmployee,
    totalEmployer,
    totalEps,
    interest: balance - openingBalance - totalEmployee - totalEmployer,
    firstMonth: {
      employee: (monthlyWage * employeePercent) / 100,
      ...employerSplit(monthlyWage, wageCeiling, employerOnFullWage),
    },
    schedule,
  };
}

// ---------------------------------------------------------------------------
// Gratuity
// ---------------------------------------------------------------------------

export type GratuityCase = "regular" | "fixed-term" | "death";

export interface GratuityInput {
  /** Last drawn monthly basic + DA (or average of last 10 months if not covered). */
  monthlySalary: number;
  years: number;
  months: number;
  days: number;
  covered: boolean;
  exemptLimit: number;
  situation: GratuityCase;
}

export function gratuity(input: GratuityInput) {
  const {
    monthlySalary,
    years,
    months,
    days,
    covered,
    exemptLimit,
    situation,
  } = input;
  check(monthlySalary > 0, "Monthly salary must be greater than 0");
  check(
    Number.isInteger(years) && years >= 0 && years <= 60,
    "Years of service must be a whole number from 0 to 60",
  );
  check(
    Number.isInteger(months) && months >= 0 && months <= 11,
    "Months must be a whole number from 0 to 11",
  );
  check(
    Number.isInteger(days) && days >= 0 && days <= 30,
    "Days must be a whole number from 0 to 30",
  );
  check(exemptLimit >= 0, "Exemption limit cannot be negative");

  const moreThanSixMonths = months > 6 || (months === 6 && days > 0);
  // Covered: a part-year of more than six months counts as a full year.
  // Not covered: only completed years count.
  const countedYears = covered && moreThanSixMonths ? years + 1 : years;
  const minimumYears =
    situation === "death" ? 0 : situation === "fixed-term" ? 1 : 5;
  const eligible = years >= minimumYears;
  const divisor = covered ? 26 : 30;
  const formulaAmount = eligible
    ? (monthlySalary * 15 * countedYears) / divisor
    : 0;
  const exempt = Math.min(formulaAmount, exemptLimit);
  return {
    eligible,
    minimumYears,
    countedYears,
    divisor,
    amount: formulaAmount,
    exempt,
    taxable: formulaAmount - exempt,
  };
}

// ---------------------------------------------------------------------------
// Professional tax
// ---------------------------------------------------------------------------

export function findPtState(id: string): PtState {
  const state = ptStates.find((s) => s.id === id);
  check(state !== undefined, "Choose a state from the list");
  return state;
}

function slabAmount(slabs: PtSlab[], income: number) {
  return slabs.find((s) => income <= s.upTo)?.amount ?? 0;
}

export interface PtResult {
  state: PtState;
  /** Usual monthly deduction (or a monthly equivalent for half-yearly states). */
  monthly: number;
  february: number;
  /** Amount per half-year, for half-yearly states. */
  halfYearly?: number;
  annual: number;
  capped: boolean;
}

export function professionalTax(
  stateId: string,
  monthlyGross: number,
  woman = false,
): PtResult {
  check(monthlyGross >= 0, "Monthly salary cannot be negative");
  const state = findPtState(stateId);
  const slabs = woman && state.womenSlabs ? state.womenSlabs : state.slabs;
  if (state.basis === "half-yearly") {
    const half = slabAmount(slabs, monthlyGross * 6);
    const annual = Math.min(half * 2, PT_ANNUAL_CAP);
    return {
      state,
      monthly: annual / 12,
      february: annual / 12,
      halfYearly: half,
      annual,
      capped: half * 2 > PT_ANNUAL_CAP,
    };
  }
  if (state.basis === "annual") {
    const yearly = slabAmount(slabs, monthlyGross * 12);
    const annual = Math.min(yearly, PT_ANNUAL_CAP);
    return {
      state,
      monthly: annual / 12,
      february: annual / 12,
      annual,
      capped: yearly > PT_ANNUAL_CAP,
    };
  }
  const monthly = slabAmount(slabs, monthlyGross);
  const top = slabs[slabs.length - 1];
  const february =
    state.februaryTopSlab !== undefined && monthly > 0 && monthly === top.amount
      ? state.februaryTopSlab
      : monthly;
  const raw = monthly * 11 + february;
  const annual = Math.min(raw, PT_ANNUAL_CAP);
  return { state, monthly, february, annual, capped: raw > PT_ANNUAL_CAP };
}

// ---------------------------------------------------------------------------
// TDS
// ---------------------------------------------------------------------------

export function findTdsSection(id: string): TdsSection {
  const section = tdsSections.find((s) => s.id === id);
  check(section !== undefined, "Choose a payment type from the list");
  return section;
}

export interface TdsInput {
  sectionId: string;
  /** This payment (or, for rent, the rent for one month). */
  amount: number;
  /** Total paid or credited to this payee in the FY, including this payment. */
  fyTotal?: number;
  hasPan: boolean;
  /** Rate override, percent. Defaults to the section rate. */
  rate?: number;
}

export function tds(input: TdsInput) {
  const section = findTdsSection(input.sectionId);
  const { amount, hasPan } = input;
  check(amount > 0, "Amount must be greater than 0");
  const fyTotal = input.fyTotal ?? amount;
  check(
    fyTotal >= amount,
    "The FY total must include this payment, so it cannot be smaller",
  );
  const rate = input.rate ?? section.rate;
  checkRate(rate, "TDS rate", 100);

  let applies: boolean;
  let taxableAmount = amount;
  let reason: string;
  switch (section.thresholdKind) {
    case "none":
      applies = true;
      reason = "No threshold applies to this payment.";
      break;
    case "per-month":
      applies = amount > section.threshold;
      reason = applies
        ? "Rent for the month is above ₹50,000, so TDS applies."
        : "Rent for the month is ₹50,000 or less, so no TDS.";
      break;
    case "contractor":
      applies = amount > section.single! || fyTotal > section.threshold;
      reason = applies
        ? "The payment is above ₹30,000 or the FY total is above ₹1,00,000, so TDS applies."
        : "The payment is ₹30,000 or less and the FY total is ₹1,00,000 or less, so no TDS.";
      break;
    case "excess": {
      const before = fyTotal - amount;
      taxableAmount = Math.max(
        0,
        Math.min(amount, fyTotal - section.threshold),
      );
      applies = taxableAmount > 0;
      reason = applies
        ? `TDS applies only to purchases above ₹50 lakh; ${before >= section.threshold ? "the whole payment" : "part of this payment"} is above the limit.`
        : "Purchases from this seller are ₹50 lakh or less this FY, so no TDS.";
      break;
    }
    case "ecommerce":
      applies = !hasPan || fyTotal > section.threshold;
      reason = applies
        ? "TDS applies (the ₹5 lakh exemption is only for individual or HUF sellers who give a PAN)."
        : "Exempt if the seller is an individual or HUF with PAN and gross sales are ₹5 lakh or less in the FY.";
      break;
    default:
      applies = fyTotal > section.threshold;
      reason = applies
        ? "The FY total is above the threshold, so TDS applies."
        : "The FY total is within the threshold, so no TDS.";
  }

  const appliedRate = hasPan ? rate : Math.max(rate, section.noPanRate);
  const tdsAmount = applies ? (taxableAmount * appliedRate) / 100 : 0;
  return {
    section,
    applies,
    reason,
    taxableAmount: applies ? taxableAmount : 0,
    appliedRate,
    tds: tdsAmount,
    net: amount - tdsAmount,
  };
}

// ---------------------------------------------------------------------------
// Leave encashment
// ---------------------------------------------------------------------------

export interface LeaveInput {
  monthlySalary: number;
  leaveDays: number;
  /** Days the monthly salary is divided by: 30 (calendar) or 26 (working). */
  divisor: number;
  /** Average monthly salary of the last 10 months (defaults to monthlySalary). */
  averageSalary?: number;
  /** Completed years of service, for the leave-credit test. */
  years?: number;
  exemptLimit: number;
  government: boolean;
}

export function leaveEncashment(input: LeaveInput) {
  const { monthlySalary, leaveDays, divisor, exemptLimit, government } = input;
  check(monthlySalary > 0, "Monthly salary must be greater than 0");
  check(
    leaveDays > 0 && leaveDays <= 1000,
    "Leave days must be from 1 to 1,000",
  );
  check(divisor === 30 || divisor === 26, "Divide by 30 or 26 days");
  check(exemptLimit >= 0, "Exemption limit cannot be negative");
  const average = input.averageSalary ?? monthlySalary;
  check(average > 0, "Average salary must be greater than 0");
  const amount = (monthlySalary / divisor) * leaveDays;
  if (government) {
    return { amount, exempt: amount, taxable: 0, limits: undefined };
  }
  const tenMonths = average * 10;
  const creditDays =
    input.years === undefined
      ? leaveDays
      : Math.min(leaveDays, input.years * 30);
  const cashEquivalent = (average / 30) * creditDays;
  const exempt = Math.min(amount, exemptLimit, tenMonths, cashEquivalent);
  return {
    amount,
    exempt,
    taxable: amount - exempt,
    limits: { tenMonths, cashEquivalent, creditDays, exemptLimit },
  };
}

// ---------------------------------------------------------------------------
// Inflation, CAGR and ROI
// ---------------------------------------------------------------------------

function checkYears(years: number) {
  check(years > 0 && years <= 100, "Years must be more than 0 and at most 100");
}

/** Future cost of something that costs `amount` today. */
export function futureCost(amount: number, inflation: number, years: number) {
  check(amount > 0, "Amount must be greater than 0");
  check(
    inflation > -50 && inflation <= 100,
    "Inflation must be between −50% and 100%",
  );
  checkYears(years);
  return amount * (1 + inflation / 100) ** years;
}

/** What `amount` received after `years` is worth in today's money. */
export function presentValue(amount: number, inflation: number, years: number) {
  check(amount > 0, "Amount must be greater than 0");
  check(
    inflation > -50 && inflation <= 100,
    "Inflation must be between −50% and 100%",
  );
  checkYears(years);
  return amount / (1 + inflation / 100) ** years;
}

export function cagr(start: number, end: number, years: number) {
  check(start > 0, "Starting value must be greater than 0");
  check(end >= 0, "Ending value cannot be negative");
  checkYears(years);
  return ((end / start) ** (1 / years) - 1) * 100;
}

export function futureFromCagr(start: number, rate: number, years: number) {
  check(start > 0, "Starting value must be greater than 0");
  check(rate > -100 && rate <= 1000, "CAGR must be between −100% and 1,000%");
  checkYears(years);
  return start * (1 + rate / 100) ** years;
}

export function roi(invested: number, returned: number, years?: number) {
  check(invested > 0, "Amount invested must be greater than 0");
  check(returned >= 0, "Final value cannot be negative");
  const gain = returned - invested;
  const simple = (gain / invested) * 100;
  let annualised: number | undefined;
  if (years !== undefined) {
    checkYears(years);
    annualised = ((returned / invested) ** (1 / years) - 1) * 100;
  }
  return { gain, simple, annualised };
}
