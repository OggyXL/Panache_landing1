/** Fixed deposit and recurring deposit maturity (Indian bank conventions). */

export type FdCompounding = 0 | 1 | 2 | 4 | 12;

export const fdCompoundingOptions: { value: FdCompounding; label: string }[] = [
  { value: 4, label: "Quarterly (most banks)" },
  { value: 12, label: "Monthly" },
  { value: 2, label: "Half-yearly" },
  { value: 1, label: "Yearly" },
  { value: 0, label: "Simple interest" },
];

export interface FdInput {
  principal: number;
  annualRate: number;
  years: number;
  months: number;
  days: number;
  compounding: FdCompounding;
}

export interface DepositResult {
  invested: number;
  maturity: number;
  interest: number;
  /** Tenure in years used for the calculation. */
  tenureYears: number;
}

/**
 * FD maturity: A = P × (1 + r/n)^(n·t), or P × (1 + r·t) for simple interest.
 * Tenure is years + months/12 + days/365. Banks may round or treat broken
 * periods slightly differently, so results are close estimates.
 */
export function fixedDeposit(input: FdInput): DepositResult {
  const { principal, annualRate, years, months, days, compounding: n } = input;
  if (!(principal > 0))
    throw new Error("Deposit amount must be greater than 0");
  if (annualRate < 0 || annualRate > 50)
    throw new Error("Interest rate must be between 0% and 50%");
  for (const [v, label] of [
    [years, "Years"],
    [months, "Months"],
    [days, "Days"],
  ] as const) {
    if (!Number.isInteger(v) || v < 0)
      throw new Error(`${label} must be a whole number of 0 or more`);
  }
  const t = years + months / 12 + days / 365;
  if (t <= 0) throw new Error("Tenure must be greater than 0");
  if (t > 30) throw new Error("Tenure must be at most 30 years");
  const r = annualRate / 100;
  const maturity =
    n === 0 ? principal * (1 + r * t) : principal * (1 + r / n) ** (n * t);
  return {
    invested: principal,
    maturity,
    interest: maturity - principal,
    tenureYears: t,
  };
}

/**
 * RD maturity with monthly instalments and quarterly compounding (the method
 * used by Indian banks): each instalment earns compound interest for the
 * months remaining until maturity.
 * M = Σ R × (1 + r/4)^(4 × k/12), k = n … 1
 */
export function recurringDeposit({
  monthly,
  annualRate,
  months,
}: {
  monthly: number;
  annualRate: number;
  months: number;
}): DepositResult {
  if (!(monthly > 0)) throw new Error("Monthly deposit must be greater than 0");
  if (annualRate < 0 || annualRate > 50)
    throw new Error("Interest rate must be between 0% and 50%");
  if (!Number.isInteger(months) || months < 1)
    throw new Error("Tenure must be at least 1 month");
  if (months > 120) throw new Error("Tenure must be at most 120 months");
  const quarterly = annualRate / 100 / 4;
  let maturity = 0;
  for (let k = months; k >= 1; k--) {
    maturity += monthly * (1 + quarterly) ** (k / 3);
  }
  const invested = monthly * months;
  return {
    invested,
    maturity,
    interest: maturity - invested,
    tenureYears: months / 12,
  };
}
