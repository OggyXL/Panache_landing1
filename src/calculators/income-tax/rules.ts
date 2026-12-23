/**
 * Indian income-tax rules for individuals (resident).
 *
 * UPDATE EVERY YEAR after the Union Budget / Finance Act. The UI shows the
 * financial year from here and warns automatically once it has ended, so
 * outdated slabs are never presented as current.
 *
 * FY 2026-27 (1 April 2026 – 31 March 2027): Budget 2026 (1 Feb 2026) kept
 * the FY 2025-26 slabs, rebate and standard deduction unchanged. The
 * Income-tax Act, 2025 applies from 1 April 2026 and renumbers sections; the
 * familiar 1961 Act section names are used in the UI because users know them.
 */

export interface Slab {
  /** Upper limit of the slab (inclusive); Infinity for the top slab. */
  upTo: number;
  /** Rate in percent. */
  rate: number;
}

export type AgeGroup = "below60" | "senior" | "superSenior";
export type Regime = "new" | "old";

export interface TaxYearRules {
  label: string;
  /** ISO dates, inclusive. */
  start: string;
  end: string;
  lastReviewed: string;
  newRegime: {
    slabs: Slab[];
    standardDeduction: number;
    rebateLimit: number;
    maxRebate: number;
    /** Highest surcharge rate (capped at 25%). */
    surchargeCap: number;
  };
  oldRegime: {
    slabs: Record<AgeGroup, Slab[]>;
    standardDeduction: number;
    rebateLimit: number;
    maxRebate: number;
  };
  /** Surcharge thresholds on taxable income. */
  surcharge: { above: number; rate: number }[];
  cess: number;
  limits: {
    section80C: number;
    section80CCD1B: number;
    homeLoanInterest: number;
    section80D: number;
  };
  /** Cities where HRA exemption uses 50% of basic + DA. */
  hraMetroCities: string[];
}

export const TAX_RULES: TaxYearRules = {
  label: "FY 2026-27",
  start: "2026-04-01",
  end: "2027-03-31",
  lastReviewed: "2026-12-23",
  newRegime: {
    slabs: [
      { upTo: 400_000, rate: 0 },
      { upTo: 800_000, rate: 5 },
      { upTo: 1_200_000, rate: 10 },
      { upTo: 1_600_000, rate: 15 },
      { upTo: 2_000_000, rate: 20 },
      { upTo: 2_400_000, rate: 25 },
      { upTo: Infinity, rate: 30 },
    ],
    standardDeduction: 75_000,
    rebateLimit: 1_200_000,
    maxRebate: 60_000,
    surchargeCap: 25,
  },
  oldRegime: {
    slabs: {
      below60: [
        { upTo: 250_000, rate: 0 },
        { upTo: 500_000, rate: 5 },
        { upTo: 1_000_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ],
      senior: [
        { upTo: 300_000, rate: 0 },
        { upTo: 500_000, rate: 5 },
        { upTo: 1_000_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ],
      superSenior: [
        { upTo: 500_000, rate: 0 },
        { upTo: 1_000_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ],
    },
    standardDeduction: 50_000,
    rebateLimit: 500_000,
    maxRebate: 12_500,
  },
  surcharge: [
    { above: 50_000_000, rate: 37 },
    { above: 20_000_000, rate: 25 },
    { above: 10_000_000, rate: 15 },
    { above: 5_000_000, rate: 10 },
  ],
  cess: 4,
  limits: {
    section80C: 150_000,
    section80CCD1B: 50_000,
    homeLoanInterest: 200_000,
    section80D: 100_000,
  },
  hraMetroCities: [
    "Delhi",
    "Mumbai",
    "Kolkata",
    "Chennai",
    "Bengaluru",
    "Hyderabad",
    "Pune",
    "Ahmedabad",
  ],
};

/** True once the configured financial year is over (rules may be stale). */
export function rulesExpired(today: string, rules = TAX_RULES) {
  return today > rules.end;
}
