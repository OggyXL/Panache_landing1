/**
 * Government rates and rules used by the finance calculators in this folder.
 *
 * These change. Each block says when it was last reviewed and what it
 * reflects. Every rate here is only a default: the calculators expose it as
 * an editable input so users can apply a newer figure.
 */

/** Date these rules were last checked against published sources. */
export const lastReviewed = "2026-12-24";

// ---------------------------------------------------------------------------
// Scheme rates
// ---------------------------------------------------------------------------

/** PPF rate notified for Q3 FY 2026-27 (October to December 2026). */
export const PPF_RATE = 7.1;
export const PPF_RATE_PERIOD = "October–December 2026 (Q3 FY 2026-27)";
export const PPF_MIN_DEPOSIT = 500;
export const PPF_MAX_DEPOSIT = 150000;

/** EPF interest rate for FY 2025-26, ratified by the government in 2026. */
export const EPF_RATE = 8.25;
export const EPF_RATE_FY = "FY 2025-26";
/**
 * EPF wage ceiling. Raised from ₹15,000 to ₹25,000 a month with effect from
 * 17 September 2026 (notification S.O. 5109(E)). EPS contributions are
 * 8.33% of pay up to the ceiling.
 */
export const EPF_WAGE_CEILING = 25000;
export const EPF_OLD_WAGE_CEILING = 15000;

/** Tax-exempt gratuity limit for non-government employees. */
export const GRATUITY_EXEMPT_LIMIT = 2000000;
/** Tax-exempt leave encashment limit for non-government employees. */
export const LEAVE_ENCASHMENT_EXEMPT_LIMIT = 2500000;

// ---------------------------------------------------------------------------
// Professional tax (state law; maximum ₹2,500 a year under Article 276(2))
// ---------------------------------------------------------------------------

export const PT_ANNUAL_CAP = 2500;

export interface PtSlab {
  /** Upper bound of the slab (inclusive); Infinity for the last slab. */
  upTo: number;
  amount: number;
}

export interface PtState {
  id: string;
  name: string;
  /** What the slab income is measured on. */
  basis: "monthly" | "half-yearly" | "annual";
  slabs: PtSlab[];
  /** Slabs for women, where a state treats them differently. */
  womenSlabs?: PtSlab[];
  /** Amount charged in February instead of the usual top-slab amount. */
  februaryTopSlab?: number;
  note: string;
}

export const ptStates: PtState[] = [
  {
    id: "maharashtra",
    name: "Maharashtra",
    basis: "monthly",
    slabs: [
      { upTo: 7500, amount: 0 },
      { upTo: 10000, amount: 175 },
      { upTo: Infinity, amount: 200 },
    ],
    womenSlabs: [
      { upTo: 25000, amount: 0 },
      { upTo: Infinity, amount: 200 },
    ],
    februaryTopSlab: 300,
    note: "₹200 a month above ₹10,000 (₹300 in February). Women earning up to ₹25,000 a month are exempt.",
  },
  {
    id: "karnataka",
    name: "Karnataka",
    basis: "monthly",
    slabs: [
      { upTo: 24999.99, amount: 0 },
      { upTo: Infinity, amount: 200 },
    ],
    februaryTopSlab: 300,
    note: "From 1 April 2025 (Karnataka Act 33 of 2025): ₹200 a month from ₹25,000, and ₹300 in February.",
  },
  {
    id: "west-bengal",
    name: "West Bengal",
    basis: "monthly",
    slabs: [
      { upTo: 10000, amount: 0 },
      { upTo: 15000, amount: 110 },
      { upTo: 25000, amount: 130 },
      { upTo: 40000, amount: 150 },
      { upTo: Infinity, amount: 200 },
    ],
    note: "Monthly slabs from ₹110 to ₹200.",
  },
  {
    id: "tamil-nadu",
    name: "Tamil Nadu (Greater Chennai)",
    basis: "half-yearly",
    slabs: [
      { upTo: 21000, amount: 0 },
      { upTo: 30000, amount: 180 },
      { upTo: 45000, amount: 425 },
      { upTo: 60000, amount: 930 },
      { upTo: 75000, amount: 1025 },
      { upTo: Infinity, amount: 1250 },
    ],
    note: "Charged per half-year on half-yearly salary. Slabs are Greater Chennai Corporation rates revised in FY 2024-25; other local bodies in Tamil Nadu may differ.",
  },
  {
    id: "gujarat",
    name: "Gujarat",
    basis: "monthly",
    slabs: [
      { upTo: 11999.99, amount: 0 },
      { upTo: Infinity, amount: 200 },
    ],
    note: "Nil below ₹12,000 a month, ₹200 a month from ₹12,000.",
  },
  {
    id: "andhra-pradesh",
    name: "Andhra Pradesh",
    basis: "monthly",
    slabs: [
      { upTo: 15000, amount: 0 },
      { upTo: 20000, amount: 150 },
      { upTo: Infinity, amount: 200 },
    ],
    note: "Nil up to ₹15,000, ₹150 up to ₹20,000, ₹200 above.",
  },
  {
    id: "telangana",
    name: "Telangana",
    basis: "monthly",
    slabs: [
      { upTo: 15000, amount: 0 },
      { upTo: 20000, amount: 150 },
      { upTo: Infinity, amount: 200 },
    ],
    note: "Same slabs as Andhra Pradesh.",
  },
  {
    id: "madhya-pradesh",
    name: "Madhya Pradesh",
    basis: "annual",
    slabs: [
      { upTo: 225000, amount: 0 },
      { upTo: 300000, amount: 1500 },
      { upTo: 400000, amount: 2000 },
      { upTo: Infinity, amount: 2500 },
    ],
    note: "Slabs are on annual salary; employers deduct it in monthly instalments.",
  },
];

// ---------------------------------------------------------------------------
// TDS (FY 2026-27)
// ---------------------------------------------------------------------------

export const TDS_FY = "FY 2026-27";
/**
 * From 1 April 2026 the Income-tax Act, 2025 replaced the 1961 Act. Non-salary
 * TDS moved to section 393 (tables of payments), salary to section 392 and
 * the no-PAN rule (old section 206AA) to section 397(2). Rates and
 * thresholds were carried over largely unchanged.
 */
export const TDS_NO_PAN_RATE = 20;
/** No-PAN rate for purchase of goods and e-commerce payments. */
export const TDS_NO_PAN_RATE_LOW = 5;

export type ThresholdKind =
  /** TDS applies once the total for the financial year exceeds the limit. */
  | "fy-total"
  /** Contractors: a single payment above `single` or the FY total above `threshold`. */
  | "contractor"
  /** Rent: payment for a month (or part of a month) above the limit. */
  | "per-month"
  /** Purchase of goods: TDS only on the amount above the limit. */
  | "excess"
  /** E-commerce: nil for an individual/HUF seller with PAN up to the limit. */
  | "ecommerce"
  | "none";

export interface TdsSection {
  id: string;
  /** Section under the Income-tax Act, 1961, still widely used. */
  oldSection: string;
  /** Provision under the Income-tax Act, 2025. */
  newRef: string;
  label: string;
  rate: number;
  threshold: number;
  thresholdKind: ThresholdKind;
  /** Single-payment limit for contractors. */
  single?: number;
  noPanRate: number;
  thresholdText: string;
}

export const tdsSections: TdsSection[] = [
  {
    id: "194a-senior",
    oldSection: "194A",
    newRef: "393(1) Table Sl. 5(ii)",
    label: "Interest from bank, co-op bank or post office (senior citizen)",
    rate: 10,
    threshold: 100000,
    thresholdKind: "fy-total",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹1,00,000 interest in the FY",
  },
  {
    id: "194a-bank",
    oldSection: "194A",
    newRef: "393(1) Table Sl. 5(ii)",
    label: "Interest from bank, co-op bank or post office (others)",
    rate: 10,
    threshold: 50000,
    thresholdKind: "fy-total",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹50,000 interest in the FY",
  },
  {
    id: "194a-other",
    oldSection: "194A",
    newRef: "393(1) Table Sl. 5(iii)",
    label: "Interest other than from a bank or post office",
    rate: 10,
    threshold: 10000,
    thresholdKind: "fy-total",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹10,000 interest in the FY",
  },
  {
    id: "194c-individual",
    oldSection: "194C",
    newRef: "393(1) Table Sl. 6(i)",
    label: "Contractor payment to an individual or HUF",
    rate: 1,
    threshold: 100000,
    single: 30000,
    thresholdKind: "contractor",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹30,000 single payment or ₹1,00,000 in the FY",
  },
  {
    id: "194c-other",
    oldSection: "194C",
    newRef: "393(1) Table Sl. 6(i)",
    label: "Contractor payment to a firm, company or others",
    rate: 2,
    threshold: 100000,
    single: 30000,
    thresholdKind: "contractor",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹30,000 single payment or ₹1,00,000 in the FY",
  },
  {
    id: "194h",
    oldSection: "194H",
    newRef: "393(1) Table Sl. 1(ii)",
    label: "Commission or brokerage",
    rate: 2,
    threshold: 20000,
    thresholdKind: "fy-total",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹20,000 in the FY",
  },
  {
    id: "194i-building",
    oldSection: "194I(b)",
    newRef: "393(1) Table Sl. 2(ii)",
    label: "Rent on land, building or furniture",
    rate: 10,
    threshold: 50000,
    thresholdKind: "per-month",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹50,000 for a month or part of a month",
  },
  {
    id: "194i-machinery",
    oldSection: "194I(a)",
    newRef: "393(1) Table Sl. 2(ii)",
    label: "Rent on plant, machinery or equipment",
    rate: 2,
    threshold: 50000,
    thresholdKind: "per-month",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹50,000 for a month or part of a month",
  },
  {
    id: "194j-professional",
    oldSection: "194J(b)",
    newRef: "393(1) Table Sl. 6(iii)",
    label: "Fees for professional services",
    rate: 10,
    threshold: 50000,
    thresholdKind: "fy-total",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹50,000 in the FY",
  },
  {
    id: "194j-technical",
    oldSection: "194J(a)",
    newRef: "393(1) Table Sl. 6(iii)",
    label: "Fees for technical services or royalty",
    rate: 2,
    threshold: 50000,
    thresholdKind: "fy-total",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "₹50,000 in the FY",
  },
  {
    id: "194j-director",
    oldSection: "194J(b)",
    newRef: "393(1) Table Sl. 6(iii)",
    label: "Director's fees or commission (non-salary)",
    rate: 10,
    threshold: 0,
    thresholdKind: "none",
    noPanRate: TDS_NO_PAN_RATE,
    thresholdText: "No threshold",
  },
  {
    id: "194q",
    oldSection: "194Q",
    newRef: "393(1) Table Sl. 8(ii)",
    label: "Purchase of goods (buyer with turnover above ₹10 crore)",
    rate: 0.1,
    threshold: 5000000,
    thresholdKind: "excess",
    noPanRate: TDS_NO_PAN_RATE_LOW,
    thresholdText: "On purchases above ₹50 lakh from one seller in the FY",
  },
  {
    id: "194o",
    oldSection: "194O",
    newRef: "393(1) Table Sl. 8(v)",
    label: "E-commerce operator paying a seller",
    rate: 0.1,
    threshold: 500000,
    thresholdKind: "ecommerce",
    noPanRate: TDS_NO_PAN_RATE_LOW,
    thresholdText:
      "Nil for an individual or HUF seller with PAN up to ₹5 lakh gross sales in the FY",
  },
];
