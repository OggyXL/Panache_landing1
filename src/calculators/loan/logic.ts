/** Loan EMI and amortisation (reducing-balance method). */

export interface LoanInput {
  /** Loan amount (principal). */
  principal: number;
  /** Annual interest rate in percent, e.g. 8.5. */
  annualRate: number;
  /** Tenure in months. */
  months: number;
}

export interface ScheduleRow {
  /** 1-based period number (month or year). */
  period: number;
  principal: number;
  interest: number;
  payment: number;
  balance: number;
}

export interface LoanResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
  monthly: ScheduleRow[];
  yearly: ScheduleRow[];
}

export function validateLoan({ principal, annualRate, months }: LoanInput) {
  if (!(principal > 0)) throw new Error("Loan amount must be greater than 0");
  if (annualRate < 0) throw new Error("Interest rate cannot be negative");
  if (annualRate > 100) throw new Error("Interest rate must be at most 100%");
  if (!Number.isInteger(months) || months < 1)
    throw new Error("Tenure must be at least 1 month");
  if (months > 600) throw new Error("Tenure must be at most 50 years");
}

/** EMI = P·r·(1+r)^n / ((1+r)^n − 1), with r the monthly rate. */
export function emi(principal: number, annualRate: number, months: number) {
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const growth = (1 + r) ** months;
  return (principal * r * growth) / (growth - 1);
}

export function calculateLoan(input: LoanInput): LoanResult {
  validateLoan(input);
  const { principal, annualRate, months } = input;
  const r = annualRate / 12 / 100;
  const payment = emi(principal, annualRate, months);

  const monthly: ScheduleRow[] = [];
  let balance = principal;
  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    // The final instalment clears whatever is left, absorbing float drift.
    const principalPart = m === months ? balance : payment - interest;
    balance = m === months ? 0 : balance - principalPart;
    monthly.push({
      period: m,
      principal: principalPart,
      interest,
      payment: principalPart + interest,
      balance: Math.max(balance, 0),
    });
  }

  const yearly: ScheduleRow[] = [];
  for (let i = 0; i < monthly.length; i += 12) {
    const slice = monthly.slice(i, i + 12);
    yearly.push({
      period: i / 12 + 1,
      principal: slice.reduce((s, row) => s + row.principal, 0),
      interest: slice.reduce((s, row) => s + row.interest, 0),
      payment: slice.reduce((s, row) => s + row.payment, 0),
      balance: slice[slice.length - 1].balance,
    });
  }

  const totalPayment = monthly.reduce((s, row) => s + row.payment, 0);
  return {
    emi: payment,
    totalInterest: totalPayment - principal,
    totalPayment,
    monthly,
    yearly,
  };
}
