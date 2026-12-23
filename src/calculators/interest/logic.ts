/** Simple and compound interest. */

export type Compounding = 1 | 2 | 4 | 12 | 365;

export const compoundingOptions: { value: Compounding; label: string }[] = [
  { value: 1, label: "Yearly" },
  { value: 2, label: "Half-yearly" },
  { value: 4, label: "Quarterly" },
  { value: 12, label: "Monthly" },
  { value: 365, label: "Daily" },
];

export interface InterestInput {
  principal: number;
  /** Annual rate in percent. */
  annualRate: number;
  /** Time in years (may be fractional). */
  years: number;
}

export interface YearRow {
  year: number;
  interest: number;
  balance: number;
}

export interface InterestResult {
  interest: number;
  amount: number;
  yearly: YearRow[];
}

function check({ principal, annualRate, years }: InterestInput) {
  if (!(principal > 0)) throw new Error("Principal must be greater than 0");
  if (annualRate < 0) throw new Error("Interest rate cannot be negative");
  if (!(years > 0)) throw new Error("Time period must be greater than 0");
  if (years > 100) throw new Error("Time period must be at most 100 years");
}

/** Yearly breakdown points, including a final fractional year. */
function yearMarks(years: number) {
  const marks: number[] = [];
  for (let y = 1; y < years; y++) marks.push(y);
  marks.push(years);
  return marks;
}

/** SI = P × R × T / 100 */
export function simpleInterest(input: InterestInput): InterestResult {
  check(input);
  const { principal, annualRate, years } = input;
  const at = (t: number) => (principal * annualRate * t) / 100;
  let previous = 0;
  const yearly = yearMarks(years).map((t) => {
    const total = at(t);
    const row = {
      year: t,
      interest: total - previous,
      balance: principal + total,
    };
    previous = total;
    return row;
  });
  const interest = at(years);
  return { interest, amount: principal + interest, yearly };
}

/** A = P × (1 + r/n)^(n·t) */
export function compoundInterest(
  input: InterestInput & { compounding: Compounding },
): InterestResult {
  check(input);
  const { principal, annualRate, years, compounding: n } = input;
  const at = (t: number) => principal * (1 + annualRate / 100 / n) ** (n * t);
  let previous = principal;
  const yearly = yearMarks(years).map((t) => {
    const balance = at(t);
    const row = { year: t, interest: balance - previous, balance };
    previous = balance;
    return row;
  });
  const amount = at(years);
  return { interest: amount - principal, amount, yearly };
}

/** Effective annual rate for a nominal rate compounded n times a year. */
export function effectiveAnnualRate(annualRate: number, n: Compounding) {
  return ((1 + annualRate / 100 / n) ** n - 1) * 100;
}
