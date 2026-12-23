/** SIP and lump-sum investment projections. */

export interface YearRow {
  year: number;
  invested: number;
  value: number;
}

export interface InvestmentResult {
  invested: number;
  value: number;
  gains: number;
  yearly: YearRow[];
}

export interface SipInput {
  /** Monthly instalment. */
  monthly: number;
  /** Expected annual return in percent. */
  annualReturn: number;
  /** Whole years. */
  years: number;
  /** Yearly increase in the instalment, in percent (step-up SIP). */
  stepUp?: number;
}

function checkCommon(annualReturn: number, years: number) {
  if (annualReturn < -50)
    throw new Error("Expected return must be at least −50%");
  if (annualReturn > 100)
    throw new Error("Expected return must be at most 100%");
  if (!Number.isInteger(years) || years < 1)
    throw new Error("Time period must be a whole number of years (1 or more)");
  if (years > 60) throw new Error("Time period must be at most 60 years");
}

/**
 * SIP future value, with instalments paid at the start of each month and the
 * annual return converted to a monthly rate of (annual ÷ 12). This matches
 * the convention used by most Indian mutual fund calculators:
 * FV = P × [((1 + i)^n − 1) ÷ i] × (1 + i)
 */
export function sip({
  monthly,
  annualReturn,
  years,
  stepUp = 0,
}: SipInput): InvestmentResult {
  if (!(monthly > 0))
    throw new Error("Monthly investment must be greater than 0");
  if (stepUp < 0 || stepUp > 100)
    throw new Error("Annual step-up must be between 0% and 100%");
  checkCommon(annualReturn, years);
  const i = annualReturn / 12 / 100;
  let value = 0;
  let invested = 0;
  let instalment = monthly;
  const yearly: YearRow[] = [];
  for (let year = 1; year <= years; year++) {
    for (let m = 0; m < 12; m++) {
      value = (value + instalment) * (1 + i);
      invested += instalment;
    }
    yearly.push({ year, invested, value });
    instalment *= 1 + stepUp / 100;
  }
  return { invested, value, gains: value - invested, yearly };
}

/** Closed-form SIP value without step-up (used to cross-check the loop). */
export function sipFormula(
  monthly: number,
  annualReturn: number,
  years: number,
) {
  const i = annualReturn / 12 / 100;
  const n = years * 12;
  if (i === 0) return monthly * n;
  return monthly * (((1 + i) ** n - 1) / i) * (1 + i);
}

/** Lump sum compounded annually: FV = P × (1 + r)^t */
export function lumpsum({
  amount,
  annualReturn,
  years,
}: {
  amount: number;
  annualReturn: number;
  years: number;
}): InvestmentResult {
  if (!(amount > 0))
    throw new Error("Investment amount must be greater than 0");
  checkCommon(annualReturn, years);
  const r = annualReturn / 100;
  const yearly: YearRow[] = [];
  for (let year = 1; year <= years; year++) {
    yearly.push({ year, invested: amount, value: amount * (1 + r) ** year });
  }
  const value = yearly[yearly.length - 1].value;
  return { invested: amount, value, gains: value - amount, yearly };
}
