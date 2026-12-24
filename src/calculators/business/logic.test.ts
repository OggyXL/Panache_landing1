import { describe, expect, it } from "vitest";
import {
  addTax,
  breakEven,
  costFromMarkup,
  flatCommission,
  hourlyFromMonthly,
  invoice,
  marginToMarkup,
  margins,
  markupFromPrices,
  markupPrice,
  markupToMargin,
  overtime,
  parseAmount,
  parseInvoiceLines,
  parseProductLines,
  parseTiers,
  payPeriods,
  payroll,
  priceForMargin,
  removeTax,
  revenue,
  taxRateFromPrices,
  tieredCommission,
  vatPayable,
} from "./logic";

describe("parsing", () => {
  it("amounts with ₹ and spaces", () => {
    expect(parseAmount(" ₹1 500 ")).toBe(1500);
    expect(parseAmount("12.5%")).toBe(12.5);
    expect(() => parseAmount("abc")).toThrow('"abc"');
    expect(() => parseAmount("")).toThrow("not a valid");
  });

  it("product lines", () => {
    const lines = parseProductLines("Tea, 20, 150\nCoffee, 35.5, 40\n\n");
    expect(lines).toHaveLength(2);
    expect(lines[1].revenue).toBe(1420);
    expect(() => parseProductLines("Tea, 20")).toThrow("Line 1");
    expect(() => parseProductLines("")).toThrow("at least one");
  });

  it("invoice lines allow commas in the description", () => {
    const lines = parseInvoiceLines(
      "Design, logo and cards, 2, 5000\nPrinting, 100, 12.5",
    );
    expect(lines[0].description).toBe("Design, logo and cards");
    expect(lines[0].amount).toBe(10000);
    expect(lines[1].amount).toBe(1250);
    expect(() => parseInvoiceLines("Thing, 0, 10")).toThrow("quantity");
    expect(() => parseInvoiceLines("Thing, 1, x")).toThrow("rate on line 1");
  });
});

describe("revenue", () => {
  it("gross and net", () => {
    expect(revenue(250, 400)).toEqual({
      gross: 100000,
      deductions: 0,
      net: 100000,
    });
    expect(revenue(250, 400, 5).net).toBe(95000);
    expect(revenue(0, 10).gross).toBe(0);
    expect(() => revenue(-1, 10)).toThrow("Price");
  });
});

describe("margins and markup", () => {
  it("gross, operating and net margins", () => {
    const r = margins({
      revenue: 1000000,
      cogs: 600000,
      operatingExpenses: 250000,
      otherExpenses: 50000,
    });
    expect(r.grossMargin).toBe(40);
    expect(r.operatingMargin).toBe(15);
    expect(r.netMargin).toBe(10);
    expect(r.markup).toBeCloseTo(66.6667, 3);
    expect(
      margins({
        revenue: 100,
        cogs: 150,
        operatingExpenses: 0,
        otherExpenses: 0,
      }).grossMargin,
    ).toBe(-50);
    expect(() =>
      margins({ revenue: 0, cogs: 0, operatingExpenses: 0, otherExpenses: 0 }),
    ).toThrow("Revenue");
  });

  it("price for a target margin", () => {
    expect(priceForMargin(600, 40)).toBeCloseTo(1000, 9);
    expect(() => priceForMargin(600, 100)).toThrow("below 100%");
  });

  it("markup both ways", () => {
    const p = markupPrice(800, 25);
    expect(p.price).toBe(1000);
    expect(p.margin).toBe(20);
    const m = markupFromPrices(800, 1000);
    expect(m.markup).toBe(25);
    expect(m.margin).toBe(20);
    expect(costFromMarkup(1000, 25)).toBe(800);
    expect(markupToMargin(25)).toBe(20);
    expect(marginToMarkup(20)).toBe(25);
    expect(marginToMarkup(50)).toBe(100);
    expect(() => markupFromPrices(0, 10)).toThrow("Cost");
  });
});

describe("break-even", () => {
  it("units, revenue and target profit", () => {
    const r = breakEven(50000, 500, 300, 20000);
    expect(r.contribution).toBe(200);
    expect(r.contributionRatio).toBe(40);
    expect(r.units).toBe(250);
    expect(r.revenue).toBe(125000);
    expect(r.targetUnits).toBe(350);
  });

  it("rounds partial units up", () => {
    expect(breakEven(1000, 7, 4).units).toBe(334); // 333.33…
    expect(breakEven(0, 10, 5).units).toBe(0);
  });

  it("rejects a price at or below variable cost", () => {
    expect(() => breakEven(1000, 5, 5)).toThrow("never break even");
  });
});

describe("commission", () => {
  it("flat", () => {
    expect(flatCommission(250000, 4, 15000)).toEqual({
      commission: 10000,
      total: 25000,
    });
    expect(() => flatCommission(100, 101)).toThrow("between 0%");
  });

  const tiers = parseTiers("100000, 2\n500000, 5\nabove, 8");

  it("parses tiers", () => {
    expect(tiers).toEqual([
      { upTo: 100000, rate: 2 },
      { upTo: 500000, rate: 5 },
      { upTo: Infinity, rate: 8 },
    ]);
    expect(() => parseTiers("500000, 5\n100000, 2")).toThrow("increase");
    expect(() => parseTiers("100000")).toThrow("Line 1");
  });

  it("marginal tiers", () => {
    // 1,00,000 × 2% + 4,00,000 × 5% + 1,00,000 × 8% = 2,000 + 20,000 + 8,000
    const r = tieredCommission(600000, tiers, "marginal");
    expect(r.commission).toBe(30000);
    expect(r.rate).toBe(5);
    expect(r.bands).toHaveLength(3);
    expect(tieredCommission(50000, tiers, "marginal").commission).toBe(1000);
    expect(tieredCommission(0, tiers, "marginal").commission).toBe(0);
  });

  it("whole-amount tiers", () => {
    expect(tieredCommission(600000, tiers, "whole").commission).toBe(48000);
    expect(tieredCommission(100000, tiers, "whole").commission).toBe(2000);
  });

  it("errors when sales exceed a closed last tier", () => {
    expect(() =>
      tieredCommission(200000, parseTiers("100000, 2"), "marginal"),
    ).toThrow("above the last tier");
  });
});

describe("VAT and sales tax", () => {
  it("add and remove", () => {
    expect(addTax(1000, 20)).toEqual({ net: 1000, tax: 200, gross: 1200 });
    const r = removeTax(1200, 20);
    expect(r.net).toBeCloseTo(1000, 9);
    expect(r.tax).toBeCloseTo(200, 9);
    expect(addTax(0, 5).gross).toBe(0);
    expect(() => addTax(100, 101)).toThrow("Tax rate");
  });

  it("rate from prices and VAT payable", () => {
    expect(taxRateFromPrices(100, 108.25)).toBeCloseTo(8.25, 9);
    expect(() => taxRateFromPrices(100, 90)).toThrow("cannot be lower");
    expect(vatPayable(500000, 300000, 5)).toEqual({
      output: 25000,
      input: 15000,
      payable: 10000,
    });
    expect(vatPayable(100, 300, 10).payable).toBe(-20);
  });
});

describe("invoice", () => {
  const lines = parseInvoiceLines("Website, 1, 40000\nHosting, 12, 500");

  it("subtotal, discount, GST and total", () => {
    const r = invoice({
      lines,
      discountType: "percent",
      discount: 10,
      gstRate: 18,
      shipping: 0,
    });
    expect(r.subtotal).toBe(46000);
    expect(r.discountAmount).toBe(4600);
    expect(r.taxable).toBe(41400);
    expect(r.gst).toBe(7452);
    expect(r.total).toBe(48852);
  });

  it("flat discount and shipping", () => {
    const r = invoice({
      lines,
      discountType: "amount",
      discount: 1000,
      gstRate: 0,
      shipping: 250,
    });
    expect(r.total).toBe(45250);
    expect(() =>
      invoice({
        lines,
        discountType: "amount",
        discount: 50000,
        gstRate: 18,
        shipping: 0,
      }),
    ).toThrow("more than the subtotal");
    expect(() =>
      invoice({
        lines,
        discountType: "percent",
        discount: 150,
        gstRate: 18,
        shipping: 0,
      }),
    ).toThrow("100%");
  });
});

describe("payroll", () => {
  const base = {
    basic: 25000,
    hra: 10000,
    otherAllowances: 5000,
    variablePay: 0,
    pfPercent: 12,
    pfCeiling: 0,
    esiPercent: 0.75,
    esiLimit: 21000,
    professionalTax: 200,
    tds: 1000,
    otherDeductions: 0,
  };

  it("gross to net", () => {
    const r = payroll(base);
    expect(r.gross).toBe(40000);
    expect(r.pf).toBe(3000);
    expect(r.esi).toBe(0); // gross above ₹21,000
    expect(r.deductions).toBe(4200);
    expect(r.net).toBe(35800);
  });

  it("ESI and PF ceiling", () => {
    const r = payroll({
      ...base,
      basic: 12000,
      hra: 4000,
      otherAllowances: 0,
      pfCeiling: 15000,
      tds: 0,
    });
    expect(r.gross).toBe(16000);
    expect(r.esi).toBe(120);
    expect(r.pf).toBe(1440);
    expect(payroll({ ...base, pfCeiling: 15000 }).pf).toBe(1800);
  });

  it("validates", () => {
    expect(() => payroll({ ...base, basic: 0 })).toThrow("Basic");
    expect(() => payroll({ ...base, tds: -1 })).toThrow(
      "TDS cannot be negative",
    );
    expect(() => payroll({ ...base, otherDeductions: 50000 })).toThrow(
      "more than gross",
    );
  });
});

describe("overtime", () => {
  it("pays hours above the threshold at the multiplier", () => {
    const r = overtime(200, 54, 48, 2);
    expect(r.regularPay).toBe(9600);
    expect(r.extra).toBe(6);
    expect(r.overtimePay).toBe(2400);
    expect(r.total).toBe(12000);
    expect(overtime(200, 40, 48, 2).overtimePay).toBe(0);
    expect(overtime(100, 10, 8, 1.5).overtimePay).toBe(300);
    expect(() => overtime(100, 10, 8, 0.5)).toThrow("multiplier");
  });

  it("hourly rate from monthly wage", () => {
    expect(hourlyFromMonthly(20800, 26, 8)).toBe(100);
    expect(() => hourlyFromMonthly(20800, 0, 8)).toThrow("Days");
  });
});

describe("hourly wage", () => {
  const s = { hoursPerDay: 8, daysPerWeek: 5, weeksPerYear: 52 };

  it("converts from hourly", () => {
    const r = payPeriods(500, "hour", s);
    expect(r.hoursPerYear).toBe(2080);
    expect(r.day).toBe(4000);
    expect(r.week).toBe(20000);
    expect(r.year).toBe(1040000);
    expect(r.month).toBeCloseTo(86666.67, 2);
  });

  it("converts from annual and monthly", () => {
    const r = payPeriods(1200000, "year", s);
    expect(r.month).toBe(100000);
    expect(r.hour).toBeCloseTo(576.92, 2);
    expect(payPeriods(100000, "month", s).year).toBe(1200000);
    expect(payPeriods(0, "day", s).year).toBe(0);
    expect(() => payPeriods(100, "hour", { ...s, daysPerWeek: 8 })).toThrow(
      "Days per week",
    );
  });
});
