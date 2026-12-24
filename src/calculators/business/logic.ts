/**
 * Pure maths for the business calculators: revenue, margins, markup,
 * break-even, commission, VAT and sales tax, invoices, payroll, overtime
 * and pay-period conversion. Every function validates its input and throws
 * a readable Error on impossible values.
 */

function check(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
const finite = (x: number) => Number.isFinite(x);

/** Parse a number that may contain ₹, commas (Indian or western) or spaces. */
export function parseAmount(raw: string, what = "value"): number {
  const cleaned = raw.replace(/[₹,\s]/g, "").replace(/%$/, "");
  const n = Number(cleaned);
  check(cleaned !== "" && finite(n), `"${raw.trim()}" is not a valid ${what}`);
  return n;
}

// ---------------------------------------------------------------------------
// Revenue
// ---------------------------------------------------------------------------

export interface ProductLine {
  name: string;
  price: number;
  quantity: number;
  revenue: number;
}

export const MAX_LINES = 100;

/** Parse lines of "name, price, quantity". */
export function parseProductLines(text: string): ProductLine[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  check(lines.length > 0, "Enter at least one line");
  check(lines.length <= MAX_LINES, `Enter at most ${MAX_LINES} lines`);
  return lines.map((line, i) => {
    const parts = line.split(",").map((p) => p.trim());
    check(
      parts.length === 3,
      `Line ${i + 1}: use “name, price, quantity” (found ${parts.length} part${parts.length === 1 ? "" : "s"})`,
    );
    const [name, priceText, qtyText] = parts;
    const price = parseAmount(priceText, `price on line ${i + 1}`);
    const quantity = parseAmount(qtyText, `quantity on line ${i + 1}`);
    check(price >= 0, `Line ${i + 1}: price cannot be negative`);
    check(quantity >= 0, `Line ${i + 1}: quantity cannot be negative`);
    return {
      name: name || `Item ${i + 1}`,
      price,
      quantity,
      revenue: price * quantity,
    };
  });
}

export function revenue(price: number, units: number, returnsPercent = 0) {
  check(price >= 0, "Price cannot be negative");
  check(units >= 0, "Units cannot be negative");
  check(
    returnsPercent >= 0 && returnsPercent <= 100,
    "Returns and discounts must be between 0% and 100%",
  );
  const gross = price * units;
  const deductions = (gross * returnsPercent) / 100;
  return { gross, deductions, net: gross - deductions };
}

// ---------------------------------------------------------------------------
// Margins and markup
// ---------------------------------------------------------------------------

export interface MarginInput {
  revenue: number;
  cogs: number;
  operatingExpenses: number;
  /** Interest, tax and other non-operating items. */
  otherExpenses: number;
}

export function margins(input: MarginInput) {
  const { revenue: rev, cogs, operatingExpenses, otherExpenses } = input;
  check(rev > 0, "Revenue must be greater than 0");
  check(cogs >= 0, "Cost of goods sold cannot be negative");
  check(operatingExpenses >= 0, "Operating expenses cannot be negative");
  check(otherExpenses >= 0, "Other expenses cannot be negative");
  const gross = rev - cogs;
  const operating = gross - operatingExpenses;
  const net = operating - otherExpenses;
  return {
    gross,
    operating,
    net,
    grossMargin: (gross / rev) * 100,
    operatingMargin: (operating / rev) * 100,
    netMargin: (net / rev) * 100,
    /** Markup on cost; undefined when cost is 0. */
    markup: cogs > 0 ? (gross / cogs) * 100 : undefined,
  };
}

/** Price that gives a target margin on the selling price. */
export function priceForMargin(cost: number, marginPercent: number) {
  check(cost > 0, "Cost must be greater than 0");
  check(
    marginPercent >= 0 && marginPercent < 100,
    "Margin must be at least 0% and below 100%",
  );
  return cost / (1 - marginPercent / 100);
}

export function markupPrice(cost: number, markupPercent: number) {
  check(cost > 0, "Cost must be greater than 0");
  check(markupPercent >= -100, "Markup cannot be below −100%");
  const price = cost * (1 + markupPercent / 100);
  return {
    price,
    profit: price - cost,
    margin: price > 0 ? ((price - cost) / price) * 100 : undefined,
  };
}

export function markupFromPrices(cost: number, price: number) {
  check(cost > 0, "Cost must be greater than 0");
  check(price > 0, "Selling price must be greater than 0");
  return {
    profit: price - cost,
    markup: ((price - cost) / cost) * 100,
    margin: ((price - cost) / price) * 100,
  };
}

export function costFromMarkup(price: number, markupPercent: number) {
  check(price > 0, "Selling price must be greater than 0");
  check(markupPercent > -100, "Markup must be above −100%");
  return price / (1 + markupPercent / 100);
}

/** Convert between markup (on cost) and margin (on price). */
export const markupToMargin = (markup: number) => {
  check(markup > -100, "Markup must be above −100%");
  return (markup / (100 + markup)) * 100;
};
export const marginToMarkup = (margin: number) => {
  check(margin < 100, "Margin must be below 100%");
  return (margin / (100 - margin)) * 100;
};

// ---------------------------------------------------------------------------
// Break-even
// ---------------------------------------------------------------------------

export function breakEven(
  fixedCosts: number,
  price: number,
  variableCost: number,
  targetProfit = 0,
) {
  check(fixedCosts >= 0, "Fixed costs cannot be negative");
  check(price > 0, "Selling price must be greater than 0");
  check(variableCost >= 0, "Variable cost cannot be negative");
  check(targetProfit >= 0, "Target profit cannot be negative");
  const contribution = price - variableCost;
  check(
    contribution > 0,
    "Selling price must be higher than the variable cost per unit, otherwise you can never break even",
  );
  const exactUnits = fixedCosts / contribution;
  const units = Math.max(0, Math.ceil(exactUnits - 1e-9));
  const targetExact = (fixedCosts + targetProfit) / contribution;
  return {
    contribution,
    contributionRatio: (contribution / price) * 100,
    exactUnits,
    units,
    revenue: exactUnits * price,
    targetUnits: Math.max(0, Math.ceil(targetExact - 1e-9)),
    targetRevenue: targetExact * price,
  };
}

// ---------------------------------------------------------------------------
// Commission
// ---------------------------------------------------------------------------

export function flatCommission(sales: number, rate: number, base = 0) {
  check(sales >= 0, "Sales cannot be negative");
  check(
    rate >= 0 && rate <= 100,
    "Commission rate must be between 0% and 100%",
  );
  check(base >= 0, "Base pay cannot be negative");
  const commission = (sales * rate) / 100;
  return { commission, total: base + commission };
}

export interface Tier {
  /** Upper bound of the tier; Infinity for the last one. */
  upTo: number;
  rate: number;
}

/**
 * Parse tiers, one per line: "upper limit, rate" and a last line
 * "above, rate" (or "*, rate"). Example:
 *   100000, 2
 *   500000, 5
 *   above, 8
 */
export function parseTiers(text: string): Tier[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  check(lines.length > 0, "Enter at least one tier");
  check(lines.length <= 20, "Enter at most 20 tiers");
  const tiers = lines.map((line, i) => {
    const parts = line.split(",").map((p) => p.trim());
    check(parts.length === 2, `Line ${i + 1}: use “upper limit, rate %”`);
    const open = /^(above|\*|rest|and above)$/i.test(parts[0]);
    const upTo = open
      ? Infinity
      : parseAmount(parts[0], `limit on line ${i + 1}`);
    const rate = parseAmount(parts[1], `rate on line ${i + 1}`);
    check(rate >= 0 && rate <= 100, `Line ${i + 1}: rate must be 0–100%`);
    check(upTo > 0, `Line ${i + 1}: limit must be greater than 0`);
    return { upTo, rate };
  });
  for (let i = 1; i < tiers.length; i++)
    check(
      tiers[i].upTo > tiers[i - 1].upTo,
      `Line ${i + 1}: limits must increase from one line to the next`,
    );
  return tiers;
}

export function tieredCommission(
  sales: number,
  tiers: Tier[],
  method: "marginal" | "whole",
) {
  check(sales >= 0, "Sales cannot be negative");
  check(tiers.length > 0, "Enter at least one tier");
  const bands: { from: number; to: number; rate: number; amount: number }[] =
    [];
  if (method === "whole") {
    const tier = tiers.find((t) => sales <= t.upTo) ?? tiers[tiers.length - 1];
    const amount = (sales * tier.rate) / 100;
    return {
      commission: amount,
      rate: tier.rate,
      bands: [{ from: 0, to: sales, rate: tier.rate, amount }],
    };
  }
  let previous = 0;
  let commission = 0;
  for (const tier of tiers) {
    if (sales <= previous) break;
    const to = Math.min(sales, tier.upTo);
    const amount = ((to - previous) * tier.rate) / 100;
    bands.push({ from: previous, to, rate: tier.rate, amount });
    commission += amount;
    previous = tier.upTo;
  }
  const last = tiers[tiers.length - 1];
  check(
    sales <= last.upTo,
    "Sales are above the last tier. End with a line like “above, 8” to cover everything",
  );
  return {
    commission,
    rate: sales > 0 ? (commission / sales) * 100 : 0,
    bands,
  };
}

// ---------------------------------------------------------------------------
// VAT and sales tax
// ---------------------------------------------------------------------------

function checkTaxRate(rate: number) {
  check(
    finite(rate) && rate >= 0 && rate <= 100,
    "Tax rate must be between 0% and 100%",
  );
}

export function addTax(net: number, rate: number) {
  check(net >= 0, "Amount cannot be negative");
  checkTaxRate(rate);
  const tax = (net * rate) / 100;
  return { net, tax, gross: net + tax };
}

export function removeTax(gross: number, rate: number) {
  check(gross >= 0, "Amount cannot be negative");
  checkTaxRate(rate);
  const net = gross / (1 + rate / 100);
  return { net, tax: gross - net, gross };
}

export function taxRateFromPrices(net: number, gross: number) {
  check(net > 0, "Price before tax must be greater than 0");
  check(
    gross >= net,
    "Price after tax cannot be lower than the price before tax",
  );
  return ((gross - net) / net) * 100;
}

/** VAT payable = output VAT on sales − input VAT on purchases. */
export function vatPayable(sales: number, purchases: number, rate: number) {
  check(sales >= 0, "Sales cannot be negative");
  check(purchases >= 0, "Purchases cannot be negative");
  checkTaxRate(rate);
  const output = (sales * rate) / 100;
  const input = (purchases * rate) / 100;
  return { output, input, payable: output - input };
}

// ---------------------------------------------------------------------------
// Invoice
// ---------------------------------------------------------------------------

export interface InvoiceLine {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

/** Parse "description, qty, rate" lines. Commas inside numbers are not allowed; use plain digits. */
export function parseInvoiceLines(text: string): InvoiceLine[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  check(lines.length > 0, "Enter at least one line item");
  check(lines.length <= MAX_LINES, `Enter at most ${MAX_LINES} line items`);
  return lines.map((line, i) => {
    const parts = line.split(",").map((p) => p.trim());
    check(
      parts.length >= 3,
      `Line ${i + 1}: use “description, quantity, rate”`,
    );
    // The description may itself contain commas: take the last two parts as numbers.
    const rateText = parts[parts.length - 1];
    const qtyText = parts[parts.length - 2];
    const description = parts.slice(0, -2).join(", ") || `Item ${i + 1}`;
    const quantity = parseAmount(qtyText, `quantity on line ${i + 1}`);
    const rate = parseAmount(rateText, `rate on line ${i + 1}`);
    check(quantity > 0, `Line ${i + 1}: quantity must be greater than 0`);
    check(rate >= 0, `Line ${i + 1}: rate cannot be negative`);
    return { description, quantity, rate, amount: quantity * rate };
  });
}

export interface InvoiceInput {
  lines: InvoiceLine[];
  discountType: "percent" | "amount";
  discount: number;
  gstRate: number;
  shipping: number;
}

export function invoice(input: InvoiceInput) {
  const { lines, discountType, discount, gstRate, shipping } = input;
  check(lines.length > 0, "Enter at least one line item");
  check(discount >= 0, "Discount cannot be negative");
  check(shipping >= 0, "Shipping cannot be negative");
  checkTaxRate(gstRate);
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const discountAmount =
    discountType === "percent" ? (subtotal * discount) / 100 : discount;
  check(
    discountType === "amount" || discount <= 100,
    "Discount cannot be more than 100%",
  );
  check(
    discountAmount <= subtotal,
    "Discount cannot be more than the subtotal",
  );
  const taxable = subtotal - discountAmount;
  const gst = (taxable * gstRate) / 100;
  const total = taxable + gst + shipping;
  return { subtotal, discountAmount, taxable, gst, shipping, total };
}

// ---------------------------------------------------------------------------
// Payroll
// ---------------------------------------------------------------------------

export interface PayrollInput {
  basic: number;
  hra: number;
  otherAllowances: number;
  /** Overtime, bonus or incentives this month. */
  variablePay: number;
  /** Employee PF, percent of basic. */
  pfPercent: number;
  /** Apply PF on basic up to this ceiling (0 = no ceiling). */
  pfCeiling: number;
  /** Employee ESI, percent of gross, if gross ≤ esiLimit. */
  esiPercent: number;
  esiLimit: number;
  professionalTax: number;
  tds: number;
  otherDeductions: number;
}

export function payroll(input: PayrollInput) {
  const {
    basic,
    hra,
    otherAllowances,
    variablePay,
    pfPercent,
    pfCeiling,
    esiPercent,
    esiLimit,
    professionalTax,
    tds,
    otherDeductions,
  } = input;
  check(basic > 0, "Basic pay must be greater than 0");
  for (const [v, label] of [
    [hra, "HRA"],
    [otherAllowances, "Other allowances"],
    [variablePay, "Overtime and bonus"],
    [professionalTax, "Professional tax"],
    [tds, "TDS"],
    [otherDeductions, "Other deductions"],
    [pfCeiling, "PF wage ceiling"],
    [esiLimit, "ESI wage limit"],
  ] as const)
    check(v >= 0, `${label} cannot be negative`);
  check(
    pfPercent >= 0 && pfPercent <= 100,
    "PF rate must be between 0% and 100%",
  );
  check(
    esiPercent >= 0 && esiPercent <= 10,
    "ESI rate must be between 0% and 10%",
  );

  const gross = basic + hra + otherAllowances + variablePay;
  const pfWage = pfCeiling > 0 ? Math.min(basic, pfCeiling) : basic;
  const pf = (pfWage * pfPercent) / 100;
  const esiApplies = esiPercent > 0 && gross <= esiLimit;
  const esi = esiApplies ? (gross * esiPercent) / 100 : 0;
  const deductions = pf + esi + professionalTax + tds + otherDeductions;
  check(deductions <= gross, "Deductions cannot be more than gross pay");
  return { gross, pf, esi, esiApplies, deductions, net: gross - deductions };
}

// ---------------------------------------------------------------------------
// Overtime
// ---------------------------------------------------------------------------

export function overtime(
  hourlyRate: number,
  hoursWorked: number,
  regularHours: number,
  multiplier: number,
) {
  check(hourlyRate > 0, "Hourly rate must be greater than 0");
  check(hoursWorked >= 0, "Hours worked cannot be negative");
  check(regularHours >= 0, "Regular hours cannot be negative");
  check(
    multiplier >= 1 && multiplier <= 5,
    "Overtime multiplier must be between 1 and 5",
  );
  const regular = Math.min(hoursWorked, regularHours);
  const extra = Math.max(0, hoursWorked - regularHours);
  const regularPay = regular * hourlyRate;
  const overtimeRate = hourlyRate * multiplier;
  const overtimePay = extra * overtimeRate;
  return {
    regular,
    extra,
    regularPay,
    overtimeRate,
    overtimePay,
    total: regularPay + overtimePay,
  };
}

/** Ordinary hourly rate from a monthly wage. */
export function hourlyFromMonthly(
  monthly: number,
  daysPerMonth: number,
  hoursPerDay: number,
) {
  check(monthly > 0, "Monthly wage must be greater than 0");
  check(
    daysPerMonth > 0 && daysPerMonth <= 31,
    "Days per month must be from 1 to 31",
  );
  check(
    hoursPerDay > 0 && hoursPerDay <= 24,
    "Hours per day must be from 1 to 24",
  );
  return monthly / daysPerMonth / hoursPerDay;
}

// ---------------------------------------------------------------------------
// Hourly wage
// ---------------------------------------------------------------------------

export type PayPeriod = "hour" | "day" | "week" | "month" | "year";

export interface Schedule {
  hoursPerDay: number;
  daysPerWeek: number;
  weeksPerYear: number;
}

export function payPeriods(amount: number, period: PayPeriod, s: Schedule) {
  check(amount >= 0, "Pay cannot be negative");
  check(
    s.hoursPerDay > 0 && s.hoursPerDay <= 24,
    "Hours per day must be more than 0 and at most 24",
  );
  check(
    s.daysPerWeek > 0 && s.daysPerWeek <= 7,
    "Days per week must be more than 0 and at most 7",
  );
  check(
    s.weeksPerYear > 0 && s.weeksPerYear <= 53,
    "Weeks per year must be more than 0 and at most 53",
  );
  const hoursPerYear = s.hoursPerDay * s.daysPerWeek * s.weeksPerYear;
  const perYear: Record<PayPeriod, number> = {
    hour: hoursPerYear,
    day: s.daysPerWeek * s.weeksPerYear,
    week: s.weeksPerYear,
    month: 12,
    year: 1,
  };
  const annual = amount * perYear[period];
  return {
    hour: annual / perYear.hour,
    day: annual / perYear.day,
    week: annual / perYear.week,
    month: annual / 12,
    year: annual,
    hoursPerYear,
  };
}
