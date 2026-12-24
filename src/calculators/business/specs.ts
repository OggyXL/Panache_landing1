import { formatINR, formatPercent, inWords } from "@/lib/money";
import { num } from "../formula/format";
import type {
  FormulaMode,
  FormulaSpec,
  NumberInput,
  SelectInput,
} from "../formula/types";
import { FieldError, single } from "../formula/types";
import { GST_RATES } from "../gst/logic";
import * as b from "./logic";

// ---- Shared helpers ---------------------------------------------------------

const money = (value: number, decimals = 2) => {
  const words = inWords(value);
  return words
    ? `${formatINR(value, decimals)} (${words})`
    : formatINR(value, decimals);
};
const inr = (value: number) => formatINR(value, 2);
const pct = (value: number) => formatPercent(value, 2);

const rupees = (
  id: string,
  label: string,
  extra: Partial<NumberInput> = {},
): NumberInput => ({
  id,
  label,
  prefix: "₹",
  min: 0,
  placeholder: "0",
  ...extra,
});
const percent = (
  id: string,
  label: string,
  extra: Partial<NumberInput> = {},
): NumberInput => ({
  id,
  label,
  suffix: "%",
  min: 0,
  max: 100,
  placeholder: "0",
  ...extra,
});

function onField<T>(field: string, fn: () => T): T {
  try {
    return fn();
  } catch (error) {
    if (error instanceof Error && !(error instanceof FieldError))
      throw new FieldError(field, error.message);
    throw error;
  }
}

// ---- Revenue -------------------------------------------------------------------

const revenue: FormulaSpec = {
  title: "Revenue",
  modeLegend: "How do you sell?",
  modes: [
    {
      id: "single",
      label: "One product",
      inputs: [
        rupees("price", "Price per unit", { placeholder: "250" }),
        { id: "units", label: "Units sold", min: 0, placeholder: "400" },
        percent("returns", "Returns and discounts", {
          default: "0",
          hint: "Share of gross sales lost to returns, allowances and discounts.",
        }),
      ],
      compute: (n) => {
        const r = b.revenue(n.price, n.units, n.returns);
        return {
          rows: [
            { label: "Net revenue", value: money(r.net), primary: true },
            { label: "Gross revenue", value: money(r.gross) },
            { label: "Returns and discounts", value: inr(r.deductions) },
          ],
          steps: [
            `Gross revenue = ${inr(n.price)} × ${num(n.units)} = ${inr(r.gross)}`,
            `Net revenue = ${inr(r.gross)} − ${num(n.returns)}% = ${inr(r.net)}`,
          ],
        };
      },
      example: { price: "250", units: "400", returns: "5" },
    },
    {
      id: "multi",
      label: "Several products",
      inputs: [
        {
          id: "lines",
          label: "Products",
          kind: "text",
          multiline: true,
          code: true,
          maxLength: 5000,
          placeholder: "Tea, 20, 150\nCoffee, 35, 40",
          hint: "One product per line: name, price, quantity. Write numbers without commas (25000, not 25,000). Up to 100 lines.",
        },
      ],
      compute: (_n, c) => {
        const lines = onField("lines", () => b.parseProductLines(c.lines));
        const total = lines.reduce((s, l) => s + l.revenue, 0);
        const units = lines.reduce((s, l) => s + l.quantity, 0);
        return {
          rows: [
            { label: "Total revenue", value: money(total), primary: true },
            { label: "Units sold", value: num(units) },
            {
              label: "Average price per unit",
              value: units > 0 ? inr(total / units) : "—",
            },
          ],
          table: {
            caption: "Revenue by product",
            headers: ["Product", "Price", "Quantity", "Revenue", "Share"],
            rows: lines.map((l) => [
              l.name,
              inr(l.price),
              num(l.quantity),
              inr(l.revenue),
              total > 0 ? pct((l.revenue / total) * 100) : "—",
            ]),
          },
        };
      },
      example: { lines: "Tea, 20, 150\nCoffee, 35, 40" },
    },
  ],
};

// ---- Profit margin -------------------------------------------------------------

const profitMargin: FormulaSpec = {
  title: "Profit Margin",
  modeLegend: "What do you want to find?",
  modes: [
    {
      id: "margins",
      label: "Gross, operating and net margin",
      inputs: [
        rupees("revenue", "Revenue (sales)", { exclusiveMin: true }),
        rupees("cogs", "Cost of goods sold", {
          hint: "Direct costs: materials, purchase cost, direct labour.",
        }),
        rupees("opex", "Operating expenses", {
          default: "0",
          hint: "Rent, salaries, marketing, utilities, depreciation.",
        }),
        rupees("other", "Interest and taxes", {
          default: "0",
          hint: "Interest, income tax and other non-operating items.",
        }),
      ],
      compute: (n) => {
        const r = b.margins({
          revenue: n.revenue,
          cogs: n.cogs,
          operatingExpenses: n.opex,
          otherExpenses: n.other,
        });
        return {
          rows: [
            {
              label: "Net profit margin",
              value: pct(r.netMargin),
              primary: true,
            },
            {
              label: "Gross margin",
              value: `${pct(r.grossMargin)} (${inr(r.gross)})`,
            },
            {
              label: "Operating margin",
              value: `${pct(r.operatingMargin)} (${inr(r.operating)})`,
            },
            { label: "Net profit", value: money(r.net) },
            {
              label: "Markup on cost of goods",
              value: r.markup === undefined ? "—" : pct(r.markup),
            },
          ],
          steps: [
            `Gross profit = ${inr(n.revenue)} − ${inr(n.cogs)} = ${inr(r.gross)} → ${pct(r.grossMargin)} of revenue`,
            `Operating profit = ${inr(r.gross)} − ${inr(n.opex)} = ${inr(r.operating)} → ${pct(r.operatingMargin)}`,
            `Net profit = ${inr(r.operating)} − ${inr(n.other)} = ${inr(r.net)} → ${pct(r.netMargin)}`,
          ],
        };
      },
      example: {
        revenue: "1000000",
        cogs: "600000",
        opex: "250000",
        other: "50000",
      },
    },
    {
      id: "price",
      label: "Price for a target margin",
      inputs: [
        rupees("cost", "Cost per unit", { exclusiveMin: true }),
        percent("margin", "Target margin", { max: 99.99 }),
      ],
      compute: (n) => {
        const price = onField("margin", () =>
          b.priceForMargin(n.cost, n.margin),
        );
        return {
          rows: [
            { label: "Selling price", value: inr(price), primary: true },
            { label: "Profit per unit", value: inr(price - n.cost) },
            {
              label: "Equivalent markup",
              value: pct(b.marginToMarkup(n.margin)),
            },
          ],
          steps: [
            `Price = cost ÷ (1 − margin) = ${inr(n.cost)} ÷ ${num(1 - n.margin / 100)} = ${inr(price)}`,
          ],
        };
      },
      example: { cost: "600", margin: "40" },
    },
  ],
};

// ---- Markup ----------------------------------------------------------------------

const markup: FormulaSpec = {
  title: "Markup",
  modeLegend: "What do you know?",
  modes: [
    {
      id: "price",
      label: "Cost and markup",
      inputs: [
        rupees("cost", "Cost", { exclusiveMin: true }),
        {
          id: "markup",
          label: "Markup",
          suffix: "%",
          min: -100,
          max: 10000,
          placeholder: "25",
        },
      ],
      compute: (n) => {
        const r = b.markupPrice(n.cost, n.markup);
        return {
          rows: [
            { label: "Selling price", value: inr(r.price), primary: true },
            { label: "Profit", value: inr(r.profit) },
            {
              label: "Margin",
              value: r.margin === undefined ? "—" : pct(r.margin),
            },
          ],
          steps: [
            `Price = ${inr(n.cost)} × (1 + ${num(n.markup)}%) = ${inr(r.price)}`,
            ...(r.margin === undefined
              ? []
              : [
                  `Margin = ${inr(r.profit)} ÷ ${inr(r.price)} = ${pct(r.margin)}`,
                ]),
          ],
        };
      },
      example: { cost: "800", markup: "25" },
    },
    {
      id: "markup",
      label: "Cost and selling price",
      inputs: [
        rupees("cost", "Cost", { exclusiveMin: true }),
        rupees("price", "Selling price", { exclusiveMin: true }),
      ],
      compute: (n) => {
        const r = b.markupFromPrices(n.cost, n.price);
        return {
          rows: [
            { label: "Markup", value: pct(r.markup), primary: true },
            { label: "Margin", value: pct(r.margin) },
            { label: "Profit", value: inr(r.profit) },
          ],
          steps: [
            `Markup = (${inr(n.price)} − ${inr(n.cost)}) ÷ ${inr(n.cost)} = ${pct(r.markup)}`,
            `Margin = (${inr(n.price)} − ${inr(n.cost)}) ÷ ${inr(n.price)} = ${pct(r.margin)}`,
          ],
        };
      },
      example: { cost: "800", price: "1000" },
    },
    {
      id: "cost",
      label: "Selling price and markup",
      inputs: [
        rupees("price", "Selling price", { exclusiveMin: true }),
        {
          id: "markup",
          label: "Markup",
          suffix: "%",
          min: -99.99,
          max: 10000,
          placeholder: "25",
        },
      ],
      compute: (n) => {
        const cost = onField("markup", () =>
          b.costFromMarkup(n.price, n.markup),
        );
        return {
          rows: [
            { label: "Cost", value: inr(cost), primary: true },
            { label: "Profit", value: inr(n.price - cost) },
            { label: "Margin", value: pct(b.markupToMargin(n.markup)) },
          ],
          steps: [
            `Cost = ${inr(n.price)} ÷ (1 + ${num(n.markup)}%) = ${inr(cost)}`,
          ],
        };
      },
      example: { price: "1000", markup: "25" },
    },
  ],
};

// ---- Break-even --------------------------------------------------------------------

const breakEven = single(
  "Break-Even",
  [
    rupees("fixed", "Fixed costs", {
      hint: "Costs that don't change with sales for the period: rent, salaries, loan EMIs.",
      placeholder: "50000",
    }),
    rupees("price", "Selling price per unit", {
      exclusiveMin: true,
      placeholder: "500",
    }),
    rupees("variable", "Variable cost per unit", {
      hint: "Materials, packaging, shipping, payment fees per unit.",
      placeholder: "300",
    }),
    rupees("target", "Target profit", { optional: true, hint: "Optional." }),
  ],
  (n) => {
    const r = onField("variable", () =>
      b.breakEven(n.fixed, n.price, n.variable, n.target ?? 0),
    );
    const rows = [
      { label: "Break-even units", value: num(r.units, 0), primary: true },
      { label: "Break-even revenue", value: money(r.revenue) },
      { label: "Contribution per unit", value: inr(r.contribution) },
      { label: "Contribution margin", value: pct(r.contributionRatio) },
    ];
    if (n.target)
      rows.push(
        { label: "Units for target profit", value: num(r.targetUnits, 0) },
        { label: "Revenue for target profit", value: money(r.targetRevenue) },
      );
    return {
      rows,
      steps: [
        `Contribution = ${inr(n.price)} − ${inr(n.variable)} = ${inr(r.contribution)} per unit`,
        `Break-even units = ${inr(n.fixed)} ÷ ${inr(r.contribution)} = ${num(r.exactUnits, 2)} → ${num(r.units, 0)} units`,
        `Break-even revenue = ${inr(n.fixed)} ÷ ${pct(r.contributionRatio)} = ${inr(r.revenue)}`,
      ],
    };
  },
  { fixed: "50000", price: "500", variable: "300", target: "20000" },
);

// ---- Commission --------------------------------------------------------------------

const commission: FormulaSpec = {
  title: "Commission",
  modeLegend: "Commission plan",
  modes: [
    {
      id: "flat",
      label: "Flat rate",
      inputs: [
        rupees("sales", "Sales amount"),
        percent("rate", "Commission rate"),
        rupees("base", "Base pay", {
          default: "0",
          hint: "Fixed salary for the period, if any.",
        }),
      ],
      compute: (n) => {
        const r = b.flatCommission(n.sales, n.rate, n.base);
        return {
          rows: [
            { label: "Commission", value: money(r.commission), primary: true },
            { label: "Total earnings", value: money(r.total) },
          ],
          steps: [
            `Commission = ${inr(n.sales)} × ${num(n.rate)}% = ${inr(r.commission)}`,
            `Total = ${inr(n.base)} + ${inr(r.commission)} = ${inr(r.total)}`,
          ],
        };
      },
      example: { sales: "250000", rate: "4", base: "15000" },
    },
    {
      id: "tiered",
      label: "Tiered (slabs)",
      inputs: [
        rupees("sales", "Sales amount"),
        {
          id: "tiers",
          label: "Tiers",
          kind: "text",
          multiline: true,
          code: true,
          maxLength: 1000,
          default: "100000, 2\n500000, 5\nabove, 8",
          hint: "One tier per line: upper limit, rate %. End with “above, rate”. Numbers without commas.",
        },
        {
          id: "method",
          label: "How tiers apply",
          kind: "select",
          default: "marginal",
          options: [
            { value: "marginal", label: "Each slab at its own rate" },
            { value: "whole", label: "Whole sales at the rate reached" },
          ],
        },
      ],
      compute: (n, c) => {
        const tiers = onField("tiers", () => b.parseTiers(c.tiers));
        const r = onField("tiers", () =>
          b.tieredCommission(
            n.sales,
            tiers,
            c.method === "whole" ? "whole" : "marginal",
          ),
        );
        return {
          rows: [
            { label: "Commission", value: money(r.commission), primary: true },
            { label: "Effective rate", value: pct(r.rate) },
          ],
          steps: r.bands.map(
            (band) =>
              `${inr(band.from)} – ${inr(band.to)} at ${num(band.rate)}% = ${inr(band.amount)}`,
          ),
        };
      },
      example: { sales: "600000" },
    },
  ],
};

// ---- Percentage commission -----------------------------------------------------------

const percentageCommission: FormulaSpec = {
  title: "Percentage Commission",
  modeLegend: "What do you want to find?",
  modes: [
    {
      id: "amount",
      label: "Commission amount",
      inputs: [
        rupees("sales", "Sale value"),
        percent("rate", "Commission rate"),
      ],
      compute: (n) => {
        const r = b.flatCommission(n.sales, n.rate);
        return {
          rows: [
            { label: "Commission", value: money(r.commission), primary: true },
            { label: "Seller keeps", value: money(n.sales - r.commission) },
          ],
          steps: [`${inr(n.sales)} × ${num(n.rate)}% = ${inr(r.commission)}`],
        };
      },
      example: { sales: "5000000", rate: "2" },
    },
    {
      id: "rate",
      label: "Commission rate",
      inputs: [
        rupees("sales", "Sale value", { exclusiveMin: true }),
        rupees("commission", "Commission paid"),
      ],
      compute: (n) => {
        if (n.commission > n.sales)
          throw new FieldError(
            "commission",
            "Commission cannot be more than the sale value",
          );
        const rate = (n.commission / n.sales) * 100;
        return {
          rows: [{ label: "Commission rate", value: pct(rate), primary: true }],
          steps: [
            `${inr(n.commission)} ÷ ${inr(n.sales)} × 100 = ${pct(rate)}`,
          ],
        };
      },
      example: { sales: "5000000", commission: "100000" },
    },
    {
      id: "sales",
      label: "Sales needed for a target",
      inputs: [
        rupees("target", "Target commission"),
        percent("rate", "Commission rate", { exclusiveMin: true }),
      ],
      compute: (n) => {
        const sales = (n.target * 100) / n.rate;
        return {
          rows: [{ label: "Sales needed", value: money(sales), primary: true }],
          steps: [`${inr(n.target)} ÷ ${num(n.rate)}% = ${inr(sales)}`],
        };
      },
      example: { target: "50000", rate: "4" },
    },
  ],
};

// ---- VAT and sales tax ---------------------------------------------------------------

const taxRate = (label: string, fallback: string): NumberInput =>
  percent("rate", label, { default: fallback });

function addRemoveModes(taxName: string, defaultRate: string): FormulaMode[] {
  const Tax = taxName.charAt(0).toUpperCase() + taxName.slice(1);
  return [
    {
      id: "add",
      label: `Add ${taxName}`,
      inputs: [
        rupees("amount", `Price before ${taxName}`),
        taxRate(`${Tax} rate`, defaultRate),
      ],
      compute: (n) => {
        const r = b.addTax(n.amount, n.rate);
        return {
          rows: [
            {
              label: `Price including ${taxName}`,
              value: money(r.gross),
              primary: true,
            },
            { label: `${Tax} amount`, value: inr(r.tax) },
          ],
          steps: [
            `${Tax} = ${inr(n.amount)} × ${num(n.rate)}% = ${inr(r.tax)}`,
            `Total = ${inr(n.amount)} + ${inr(r.tax)} = ${inr(r.gross)}`,
          ],
        };
      },
      example: { amount: "1000", rate: defaultRate },
    },
    {
      id: "remove",
      label: `Remove ${taxName}`,
      inputs: [
        rupees("amount", `Price including ${taxName}`),
        taxRate(`${Tax} rate`, defaultRate),
      ],
      compute: (n) => {
        const r = b.removeTax(n.amount, n.rate);
        return {
          rows: [
            {
              label: `Price before ${taxName}`,
              value: money(r.net),
              primary: true,
            },
            { label: `${Tax} included`, value: inr(r.tax) },
          ],
          steps: [
            `Net = ${inr(n.amount)} ÷ (1 + ${num(n.rate)}%) = ${inr(r.net)}`,
            `${Tax} = ${inr(n.amount)} − ${inr(r.net)} = ${inr(r.tax)}`,
          ],
        };
      },
      example: { amount: "1200", rate: defaultRate },
    },
  ];
}

const vat: FormulaSpec = {
  title: "VAT",
  modeLegend: "What do you want to do?",
  modes: [
    ...addRemoveModes("VAT", "20"),
    {
      id: "payable",
      label: "VAT payable",
      inputs: [
        rupees("sales", "Sales (before VAT)"),
        rupees("purchases", "Purchases (before VAT)"),
        taxRate("VAT rate", "20"),
      ],
      compute: (n) => {
        const r = b.vatPayable(n.sales, n.purchases, n.rate);
        return {
          rows: [
            {
              label: r.payable < 0 ? "VAT refundable" : "VAT payable",
              value: money(Math.abs(r.payable)),
              primary: true,
            },
            { label: "Output VAT on sales", value: inr(r.output) },
            { label: "Input VAT on purchases", value: inr(r.input) },
          ],
          steps: [
            `Output VAT = ${inr(n.sales)} × ${num(n.rate)}% = ${inr(r.output)}`,
            `Input VAT = ${inr(n.purchases)} × ${num(n.rate)}% = ${inr(r.input)}`,
            `Payable = ${inr(r.output)} − ${inr(r.input)} = ${inr(r.payable)}`,
          ],
        };
      },
      example: { sales: "500000", purchases: "300000", rate: "5" },
    },
  ],
};

const salesTax: FormulaSpec = {
  title: "Sales Tax",
  modeLegend: "What do you want to do?",
  modes: [
    ...addRemoveModes("sales tax", "8"),
    {
      id: "rate",
      label: "Find the tax rate",
      inputs: [
        rupees("net", "Price before tax", { exclusiveMin: true }),
        rupees("gross", "Price after tax", { exclusiveMin: true }),
      ],
      compute: (n) => {
        const rate = onField("gross", () =>
          b.taxRateFromPrices(n.net, n.gross),
        );
        return {
          rows: [
            { label: "Tax rate", value: pct(rate), primary: true },
            { label: "Tax amount", value: inr(n.gross - n.net) },
          ],
          steps: [
            `(${inr(n.gross)} − ${inr(n.net)}) ÷ ${inr(n.net)} × 100 = ${pct(rate)}`,
          ],
        };
      },
      example: { net: "100", gross: "108.25" },
    },
  ],
};

// ---- Invoice --------------------------------------------------------------------------

const gstRates: SelectInput = {
  id: "gst",
  label: "GST rate",
  kind: "select",
  default: "18",
  options: GST_RATES.map((r) => ({ value: String(r), label: `${r}%` })),
  hint: "Most goods and services are taxed at 5% or 18%. Check the rate for your HSN or SAC code.",
};

const invoiceSpec = single(
  "Invoice",
  [
    {
      id: "lines",
      label: "Line items",
      kind: "text",
      multiline: true,
      code: true,
      maxLength: 8000,
      placeholder: "Website design, 1, 40000\nHosting (months), 12, 500",
      hint: "One item per line: description, quantity, rate. Write numbers without commas. Up to 100 lines.",
    },
    {
      id: "discountType",
      label: "Discount type",
      kind: "select",
      default: "percent",
      options: [
        { value: "percent", label: "Percentage" },
        { value: "amount", label: "Fixed amount (₹)" },
      ],
    },
    { id: "discount", label: "Discount", min: 0, default: "0" },
    gstRates,
    {
      id: "supply",
      label: "Supply type",
      kind: "select",
      default: "intra",
      options: [
        { value: "intra", label: "Within the state (CGST + SGST)" },
        { value: "inter", label: "Another state (IGST)" },
      ],
    },
    rupees("shipping", "Shipping or other charges (no GST)", { default: "0" }),
  ],
  (n, c) => {
    const lines = onField("lines", () => b.parseInvoiceLines(c.lines));
    const r = onField("discount", () =>
      b.invoice({
        lines,
        discountType: c.discountType === "amount" ? "amount" : "percent",
        discount: n.discount,
        gstRate: Number(c.gst),
        shipping: n.shipping,
      }),
    );
    const rows = [
      { label: "Invoice total", value: money(r.total), primary: true },
      { label: "Subtotal", value: inr(r.subtotal) },
      { label: "Discount", value: inr(r.discountAmount) },
      { label: "Taxable value", value: inr(r.taxable) },
    ];
    if (c.supply === "inter")
      rows.push({ label: `IGST @ ${c.gst}%`, value: inr(r.gst) });
    else
      rows.push(
        { label: `CGST @ ${num(Number(c.gst) / 2)}%`, value: inr(r.gst / 2) },
        { label: `SGST @ ${num(Number(c.gst) / 2)}%`, value: inr(r.gst / 2) },
      );
    if (r.shipping > 0)
      rows.push({
        label: "Shipping and other charges",
        value: inr(r.shipping),
      });
    return {
      rows,
      table: {
        caption: "Line items",
        headers: ["#", "Description", "Qty", "Rate", "Amount"],
        rows: lines.map((l, i) => [
          String(i + 1),
          l.description,
          num(l.quantity),
          inr(l.rate),
          inr(l.amount),
        ]),
      },
      steps: [
        `Subtotal = ${inr(r.subtotal)}`,
        `Taxable value = ${inr(r.subtotal)} − ${inr(r.discountAmount)} = ${inr(r.taxable)}`,
        `GST = ${inr(r.taxable)} × ${c.gst}% = ${inr(r.gst)}`,
        `Total = ${inr(r.taxable)} + ${inr(r.gst)}${r.shipping > 0 ? ` + ${inr(r.shipping)}` : ""} = ${inr(r.total)}`,
      ],
      note: "Shipping charged to the customer is often part of the taxable value under GST when it is part of the same supply. Add it as a line item if so.",
    };
  },
  {
    lines: "Website design, 1, 40000\nHosting (months), 12, 500",
    discount: "10",
  },
);

// ---- Payroll ----------------------------------------------------------------------------

const payrollSpec = single(
  "Payroll",
  [
    rupees("basic", "Basic pay (+ DA)", {
      exclusiveMin: true,
      placeholder: "25000",
    }),
    rupees("hra", "HRA", { default: "0" }),
    rupees("allowances", "Other allowances", { default: "0" }),
    rupees("variable", "Overtime, bonus or incentives", { default: "0" }),
    percent("pf", "Employee PF", {
      default: "12",
      hint: "Percent of basic. 0 if not covered.",
    }),
    rupees("pfCeiling", "Limit PF to basic of", {
      default: "0",
      hint: "0 = PF on full basic. Enter 25000 if PF is restricted to the statutory wage ceiling.",
    }),
    percent("esi", "Employee ESI", {
      default: "0.75",
      max: 10,
      hint: "Deducted only when gross pay is within the ESI wage limit.",
    }),
    rupees("esiLimit", "ESI wage limit", { default: "21000" }),
    rupees("pt", "Professional tax", { default: "200" }),
    rupees("tds", "TDS (income tax)", {
      default: "0",
      hint: "Use the in-hand salary calculator to estimate it.",
    }),
    rupees("otherDeductions", "Other deductions", {
      default: "0",
      hint: "Loan recovery, canteen, insurance.",
    }),
  ],
  (n) => {
    const r = onField("otherDeductions", () =>
      b.payroll({
        basic: n.basic,
        hra: n.hra,
        otherAllowances: n.allowances,
        variablePay: n.variable,
        pfPercent: n.pf,
        pfCeiling: n.pfCeiling,
        esiPercent: n.esi,
        esiLimit: n.esiLimit,
        professionalTax: n.pt,
        tds: n.tds,
        otherDeductions: n.otherDeductions,
      }),
    );
    return {
      rows: [
        { label: "Net pay", value: money(r.net), primary: true },
        { label: "Gross pay", value: money(r.gross) },
        { label: "Total deductions", value: inr(r.deductions) },
        { label: "Employee PF", value: inr(r.pf) },
        {
          label: "Employee ESI",
          value: r.esiApplies ? inr(r.esi) : "Not applicable",
        },
      ],
      steps: [
        `Gross = ${inr(n.basic)} + ${inr(n.hra)} + ${inr(n.allowances)} + ${inr(n.variable)} = ${inr(r.gross)}`,
        `Deductions = PF ${inr(r.pf)} + ESI ${inr(r.esi)} + PT ${inr(n.pt)} + TDS ${inr(n.tds)} + other ${inr(n.otherDeductions)} = ${inr(r.deductions)}`,
        `Net pay = ${inr(r.gross)} − ${inr(r.deductions)} = ${inr(r.net)}`,
      ],
      breakdown: {
        title: "Where gross pay goes",
        parts: [
          { label: "Net pay", value: r.net, display: inr(r.net) },
          {
            label: "PF and ESI",
            value: r.pf + r.esi,
            display: inr(r.pf + r.esi),
          },
          {
            label: "Taxes (PT + TDS)",
            value: n.pt + n.tds,
            display: inr(n.pt + n.tds),
          },
          {
            label: "Other",
            value: n.otherDeductions,
            display: inr(n.otherDeductions),
          },
        ],
      },
      note: "Employer PF and ESI contributions are a cost to the company on top of gross pay and are not deducted from it.",
    };
  },
  { basic: "25000", hra: "10000", allowances: "5000" },
);

// ---- Overtime -----------------------------------------------------------------------------

const multiplier: NumberInput = {
  id: "multiplier",
  label: "Overtime multiplier",
  suffix: "×",
  min: 1,
  max: 5,
  default: "2",
  hint: "The Factories Act pays twice the ordinary rate. Use 1.5 for time-and-a-half.",
};
const thresholdInputs: NumberInput[] = [
  {
    id: "hours",
    label: "Hours worked",
    suffix: "hours",
    min: 0,
    max: 1000,
    placeholder: "54",
  },
  {
    id: "regular",
    label: "Regular hours before overtime",
    suffix: "hours",
    min: 0,
    max: 1000,
    default: "48",
    hint: "48 a week or 9 a day under the Factories Act. Use the same period as hours worked.",
  },
  multiplier,
];

function overtimeResult(
  rate: number,
  n: Record<string, number>,
  rateStep?: string,
) {
  const r = b.overtime(rate, n.hours, n.regular, n.multiplier);
  return {
    note: "Pay shown is for the hours entered, for the same period as the regular-hours limit (a day or a week).",
    rows: [
      { label: "Total pay", value: money(r.total), primary: true },
      { label: "Overtime pay", value: inr(r.overtimePay) },
      { label: "Regular pay", value: inr(r.regularPay) },
      { label: "Overtime hours", value: num(r.extra, 2) },
      { label: "Overtime rate per hour", value: inr(r.overtimeRate) },
    ],
    steps: [
      ...(rateStep ? [rateStep] : []),
      `Regular pay = ${num(r.regular, 2)} h × ${inr(rate)} = ${inr(r.regularPay)}`,
      `Overtime = ${num(r.extra, 2)} h × ${inr(rate)} × ${num(n.multiplier)} = ${inr(r.overtimePay)}`,
    ],
  };
}

const overtimeSpec: FormulaSpec = {
  title: "Overtime",
  modeLegend: "How are you paid?",
  modes: [
    {
      id: "hourly",
      label: "Hourly rate",
      inputs: [
        rupees("rate", "Ordinary hourly rate", { exclusiveMin: true }),
        ...thresholdInputs,
      ],
      compute: (n) => overtimeResult(n.rate, n),
      example: { rate: "200", hours: "54" },
    },
    {
      id: "monthly",
      label: "Monthly wage",
      inputs: [
        rupees("monthly", "Monthly wage", {
          exclusiveMin: true,
          hint: "Basic + allowances that count as ordinary wages (not bonus or overtime).",
        }),
        {
          id: "days",
          label: "Working days per month",
          min: 1,
          max: 31,
          default: "26",
        },
        {
          id: "hoursPerDay",
          label: "Hours per day",
          min: 1,
          max: 24,
          default: "8",
        },
        ...thresholdInputs,
      ],
      compute: (n) => {
        const rate = onField("days", () =>
          b.hourlyFromMonthly(n.monthly, n.days, n.hoursPerDay),
        );
        return overtimeResult(
          rate,
          n,
          `Hourly rate = ${inr(n.monthly)} ÷ ${num(n.days)} days ÷ ${num(n.hoursPerDay)} h = ${inr(rate)}`,
        );
      },
      example: { monthly: "20800", hours: "54" },
    },
  ],
};

// ---- Hourly wage ---------------------------------------------------------------------------

const hourlyWage = single(
  "Hourly Wage",
  [
    rupees("amount", "Pay", { placeholder: "500" }),
    {
      id: "period",
      label: "Per",
      kind: "select",
      default: "hour",
      options: [
        { value: "hour", label: "Hour" },
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
        { value: "year", label: "Year" },
      ],
    },
    {
      id: "hoursPerDay",
      label: "Hours per day",
      min: 0,
      exclusiveMin: true,
      max: 24,
      default: "8",
    },
    {
      id: "daysPerWeek",
      label: "Days per week",
      min: 0,
      exclusiveMin: true,
      max: 7,
      default: "5",
    },
    {
      id: "weeksPerYear",
      label: "Paid weeks per year",
      min: 0,
      exclusiveMin: true,
      max: 53,
      default: "52",
      hint: "52 if you are paid for holidays and leave; fewer if unpaid.",
    },
  ],
  (n, c) => {
    const period = c.period as b.PayPeriod;
    const r = b.payPeriods(n.amount, period, {
      hoursPerDay: n.hoursPerDay,
      daysPerWeek: n.daysPerWeek,
      weeksPerYear: n.weeksPerYear,
    });
    const all: [b.PayPeriod, string, number][] = [
      ["hour", "Hourly", r.hour],
      ["day", "Daily", r.day],
      ["week", "Weekly", r.week],
      ["month", "Monthly", r.month],
      ["year", "Yearly", r.year],
    ];
    const primary = period === "year" ? "hour" : "year";
    return {
      rows: all.map(([id, label, value]) => ({
        label,
        value: money(value),
        primary: id === primary,
      })),
      steps: [
        `Hours per year = ${num(n.hoursPerDay)} × ${num(n.daysPerWeek)} × ${num(n.weeksPerYear)} = ${num(r.hoursPerYear)}`,
        `Yearly pay = ${inr(r.year)}; monthly = yearly ÷ 12 = ${inr(r.month)}`,
      ],
    };
  },
  { amount: "500", period: "hour" },
);

export const businessSpecs: Record<string, FormulaSpec> = {
  "revenue-calculator": revenue,
  "profit-margin-calculator": profitMargin,
  "markup-calculator": markup,
  "break-even-calculator": breakEven,
  "commission-calculator": commission,
  "percentage-commission-calculator": percentageCommission,
  "vat-calculator": vat,
  "sales-tax-calculator": salesTax,
  "invoice-calculator": invoiceSpec,
  "payroll-calculator": payrollSpec,
  "overtime-calculator": overtimeSpec,
  "hourly-wage-calculator": hourlyWage,
};
