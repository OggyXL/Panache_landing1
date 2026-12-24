import { formatINR, formatPercent, inWords } from "@/lib/money";
import { num } from "../formula/format";
import type {
  FormulaSpec,
  InputSpec,
  NumberInput,
  SelectInput,
} from "../formula/types";
import { FieldError, single } from "../formula/types";
import * as f from "./logic";
import {
  EPF_RATE,
  EPF_RATE_FY,
  EPF_WAGE_CEILING,
  GRATUITY_EXEMPT_LIMIT,
  LEAVE_ENCASHMENT_EXEMPT_LIMIT,
  PPF_RATE,
  PPF_RATE_PERIOD,
  PT_ANNUAL_CAP,
  TDS_FY,
  lastReviewed,
  ptStates,
  tdsSections,
} from "./rules";

// ---- Shared helpers ---------------------------------------------------------

/** "₹40,68,209 (40.68 lakh)" */
const money = (value: number, decimals = 0) => {
  const words = inWords(value);
  return words
    ? `${formatINR(value, decimals)} (${words})`
    : formatINR(value, decimals);
};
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
  exclusiveMin: true,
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
const yearsInput = (id = "years", label = "Years"): NumberInput => ({
  id,
  label,
  suffix: "years",
  min: 0,
  exclusiveMin: true,
  max: 100,
  placeholder: "5",
});

/** Run a logic call and pin a known validation message to a field. */
function onField<T>(field: string, fn: () => T): T {
  try {
    return fn();
  } catch (error) {
    if (error instanceof Error && !(error instanceof FieldError))
      throw new FieldError(field, error.message);
    throw error;
  }
}

// ---- Loan eligibility ---------------------------------------------------------

const loanEligibility = single(
  "Loan Eligibility",
  [
    rupees("income", "Net monthly income", {
      hint: "Take-home pay after tax and PF.",
      placeholder: "80000",
    }),
    rupees("existing", "Existing EMIs per month", {
      exclusiveMin: false,
      default: "0",
      hint: "Car, personal or other loan EMIs you already pay. Include credit card minimum dues.",
    }),
    percent("foir", "FOIR (EMI-to-income limit)", {
      default: "50",
      min: 1,
      max: 90,
      hint: "Lenders usually allow 40–60% of net income for all EMIs together.",
    }),
    percent("rate", "Interest rate", {
      default: "8.5",
      max: 50,
      suffix: "% p.a.",
    }),
    {
      id: "years",
      label: "Tenure",
      suffix: "years",
      min: 1,
      max: 30,
      integer: true,
      default: "20",
    },
  ],
  (n) => {
    const r = f.loanEligibility({
      monthlyIncome: n.income,
      existingEmi: n.existing,
      foir: n.foir,
      annualRate: n.rate,
      months: n.years * 12,
    });
    return {
      rows: [
        { label: "Maximum loan", value: money(r.maxLoan), primary: true },
        { label: "Maximum EMI", value: formatINR(r.maxEmi) },
        {
          label: "All EMIs allowed at this FOIR",
          value: formatINR(r.allowedObligations),
        },
        { label: "Total interest", value: money(r.totalInterest) },
        { label: "Total repayment", value: money(r.totalPaid) },
      ],
      steps: [
        `EMIs allowed = ${formatINR(n.income)} × ${num(n.foir)}% = ${formatINR(r.allowedObligations)}`,
        `Maximum new EMI = ${formatINR(r.allowedObligations)} − ${formatINR(n.existing)} = ${formatINR(r.maxEmi)}`,
        `At ${num(n.rate)}% for ${n.years} years, each ₹1 lakh of loan costs ${formatINR(r.emiPerLakh, 2)} a month`,
        `Maximum loan = ${formatINR(r.maxEmi)} × (1 − (1 + r)^−n) ÷ r = ${formatINR(r.maxLoan)}`,
      ],
      note:
        r.maxEmi === 0
          ? "Your existing EMIs already use up the FOIR limit, so a lender is unlikely to approve a new loan until some are repaid."
          : "This is an estimate. Lenders also look at your credit score, age, job stability and the property or vehicle value (loan-to-value limits).",
      breakdown:
        r.maxLoan > 0
          ? {
              title: "Repayment over the tenure",
              parts: [
                {
                  label: "Principal",
                  value: r.maxLoan,
                  display: formatINR(r.maxLoan),
                },
                {
                  label: "Interest",
                  value: r.totalInterest,
                  display: formatINR(r.totalInterest),
                },
              ],
            }
          : undefined,
    };
  },
  { income: "100000", existing: "10000", foir: "50", rate: "8.5", years: "20" },
);

// ---- PPF ---------------------------------------------------------------------

const ppf = single(
  "PPF",
  [
    rupees("deposit", "Yearly deposit", {
      min: 500,
      exclusiveMin: false,
      max: 150000,
      default: "150000",
      hint: "₹500 to ₹1,50,000 per financial year. Deposit before 5 April to earn interest for the full year.",
    }),
    percent("rate", "Interest rate", {
      default: String(PPF_RATE),
      max: 20,
      suffix: "% p.a.",
      hint: `${PPF_RATE}% is the rate for ${PPF_RATE_PERIOD}. The government reviews it every quarter.`,
    }),
    {
      id: "extensions",
      label: "Extensions after 15 years",
      kind: "select",
      default: "0",
      options: [
        { value: "0", label: "None (15 years)" },
        { value: "1", label: "1 block (20 years)" },
        { value: "2", label: "2 blocks (25 years)" },
        { value: "3", label: "3 blocks (30 years)" },
        { value: "4", label: "4 blocks (35 years)" },
      ],
    },
    {
      id: "extensionDeposits",
      label: "During extensions",
      kind: "select",
      default: "with",
      options: [
        { value: "with", label: "Keep depositing" },
        {
          value: "without",
          label: "Stop deposits (balance still earns interest)",
        },
      ],
    },
  ],
  (n, c) => {
    const r = onField("deposit", () =>
      f.ppf({
        yearlyDeposit: n.deposit,
        annualRate: n.rate,
        extensions: Number(c.extensions),
        depositDuringExtension: c.extensionDeposits !== "without",
      }),
    );
    return {
      rows: [
        { label: "Maturity value", value: money(r.maturity), primary: true },
        { label: "Total deposited", value: money(r.invested) },
        { label: "Interest earned", value: money(r.interest) },
        { label: "Term", value: `${r.years} years` },
      ],
      steps: [
        `Each year: balance = (previous balance + deposit) × (1 + ${num(n.rate)}%)`,
        `After ${r.years} years: ${formatINR(r.maturity)}`,
      ],
      breakdown: {
        title: "Maturity value",
        parts: [
          {
            label: "Deposits",
            value: r.invested,
            display: formatINR(r.invested),
          },
          {
            label: "Interest",
            value: r.interest,
            display: formatINR(r.interest),
          },
        ],
      },
      table: {
        caption: "Year-by-year PPF balance",
        headers: ["Year", "Deposit", "Interest", "Balance"],
        rows: r.schedule.map((y) => [
          String(y.year),
          formatINR(y.deposit),
          formatINR(y.interest),
          formatINR(y.balance),
        ]),
      },
      note: "PPF interest, deposits (under the old regime, section 80C limit) and maturity are tax-free. Actual interest is worked out monthly on the lowest balance between the 5th and the month end and credited each March.",
    };
  },
  { deposit: "150000", rate: String(PPF_RATE) },
);

// ---- Discount -----------------------------------------------------------------

const discount: FormulaSpec = {
  title: "Discount",
  modeLegend: "What do you want to find?",
  modes: [
    {
      id: "price",
      label: "Price after discount",
      inputs: [
        rupees("price", "Original price", { exclusiveMin: false }),
        percent("off", "Discount"),
      ],
      compute: (n) => {
        const r = f.discount(n.price, n.off);
        return {
          rows: [
            {
              label: "Price after discount",
              value: formatINR(r.final, 2),
              primary: true,
            },
            { label: "You save", value: formatINR(r.saved, 2) },
          ],
          steps: [
            `Saving = ${formatINR(n.price, 2)} × ${num(n.off)}% = ${formatINR(r.saved, 2)}`,
            `Final price = ${formatINR(n.price, 2)} − ${formatINR(r.saved, 2)} = ${formatINR(r.final, 2)}`,
          ],
        };
      },
      example: { price: "2000", off: "25" },
    },
    {
      id: "successive",
      label: "Successive discounts",
      inputs: [
        rupees("price", "Original price", { exclusiveMin: false }),
        {
          id: "discounts",
          label: "Discounts, in order",
          kind: "text",
          placeholder: "10, 20",
          maxLength: 100,
          hint: "Up to 10 percentages separated by commas, e.g. 40, 10 for “40% + extra 10% off”.",
        },
      ],
      compute: (n, c) => {
        const list = onField("discounts", () =>
          f.parsePercentList(c.discounts),
        );
        const r = onField("discounts", () =>
          f.successiveDiscounts(n.price, list),
        );
        return {
          rows: [
            {
              label: "Final price",
              value: formatINR(r.final, 2),
              primary: true,
            },
            { label: "Total saving", value: formatINR(r.saved, 2) },
            {
              label: "Effective single discount",
              value: pct(r.effectivePercent),
            },
            {
              label: "Simple sum of discounts (not the real saving)",
              value: pct(list.reduce((a, b) => a + b, 0)),
            },
          ],
          steps: r.stages.map(
            (s, i) =>
              `Discount ${i + 1}: ${formatINR(s.before, 2)} − ${num(s.percent)}% (${formatINR(s.off, 2)}) = ${formatINR(s.after, 2)}`,
          ),
        };
      },
      example: { price: "1000", discounts: "10, 20" },
    },
    {
      id: "percent",
      label: "Discount % from two prices",
      inputs: [
        rupees("original", "Original price"),
        rupees("sale", "Sale price", { exclusiveMin: false }),
      ],
      compute: (n) => {
        const r = onField("sale", () => f.discountPercent(n.original, n.sale));
        return {
          rows: [
            { label: "Discount", value: pct(r.percent), primary: true },
            { label: "Amount saved", value: formatINR(r.saved, 2) },
          ],
          steps: [
            `Discount % = (${formatINR(n.original, 2)} − ${formatINR(n.sale, 2)}) ÷ ${formatINR(n.original, 2)} × 100 = ${pct(r.percent)}`,
          ],
        };
      },
      example: { original: "800", sale: "600" },
    },
  ],
};

// ---- Profit and loss ----------------------------------------------------------

const profitLoss: FormulaSpec = {
  title: "Profit and Loss",
  modeLegend: "What do you know?",
  modes: [
    {
      id: "amounts",
      label: "Cost and selling price",
      inputs: [
        rupees("cost", "Cost price"),
        rupees("selling", "Selling price", { exclusiveMin: false }),
      ],
      compute: (n) => {
        const r = f.profitLoss(n.cost, n.selling);
        const word =
          r.amount > 0 ? "Profit" : r.amount < 0 ? "Loss" : "No profit or loss";
        return {
          rows: [
            {
              label: r.amount < 0 ? "Loss" : "Profit",
              value: `${formatINR(Math.abs(r.amount), 2)} (${pct(Math.abs(r.percent))})`,
              primary: true,
            },
            { label: "Result", value: word },
            { label: "Profit % on cost", value: pct(r.percent) },
            {
              label: "Margin on selling price",
              value: r.marginOnSale === undefined ? "—" : pct(r.marginOnSale),
            },
          ],
          steps: [
            `${word === "Loss" ? "Loss" : "Profit"} = SP − CP = ${formatINR(n.selling, 2)} − ${formatINR(n.cost, 2)} = ${formatINR(r.amount, 2)}`,
            `% on cost = ${formatINR(r.amount, 2)} ÷ ${formatINR(n.cost, 2)} × 100 = ${pct(r.percent)}`,
          ],
        };
      },
      example: { cost: "800", selling: "1000" },
    },
    {
      id: "selling",
      label: "Selling price from profit %",
      inputs: [
        rupees("cost", "Cost price"),
        {
          id: "percent",
          label: "Profit % (negative for a loss)",
          suffix: "%",
          min: -100,
          max: 10000,
          placeholder: "20",
        },
      ],
      compute: (n) => {
        const sp = onField("percent", () =>
          f.sellingFromPercent(n.cost, n.percent),
        );
        return {
          rows: [
            { label: "Selling price", value: formatINR(sp, 2), primary: true },
            {
              label: n.percent < 0 ? "Loss amount" : "Profit amount",
              value: formatINR(Math.abs(sp - n.cost), 2),
            },
          ],
          steps: [
            `SP = CP × (1 + ${num(n.percent)}% ) = ${formatINR(n.cost, 2)} × ${num(1 + n.percent / 100)} = ${formatINR(sp, 2)}`,
          ],
        };
      },
      example: { cost: "500", percent: "20" },
    },
    {
      id: "cost",
      label: "Cost price from profit %",
      inputs: [
        rupees("selling", "Selling price"),
        {
          id: "percent",
          label: "Profit % (negative for a loss)",
          suffix: "%",
          min: -99.99,
          max: 10000,
          placeholder: "20",
        },
      ],
      compute: (n) => {
        const cp = onField("percent", () =>
          f.costFromPercent(n.selling, n.percent),
        );
        return {
          rows: [
            { label: "Cost price", value: formatINR(cp, 2), primary: true },
            {
              label: n.percent < 0 ? "Loss amount" : "Profit amount",
              value: formatINR(Math.abs(n.selling - cp), 2),
            },
          ],
          steps: [
            `CP = SP ÷ (1 + ${num(n.percent)}%) = ${formatINR(n.selling, 2)} ÷ ${num(1 + n.percent / 100)} = ${formatINR(cp, 2)}`,
          ],
        };
      },
      example: { selling: "600", percent: "20" },
    },
  ],
};

// ---- EPF --------------------------------------------------------------------------

const epf = single(
  "EPF",
  [
    rupees("wage", "Monthly basic + DA", { placeholder: "30000" }),
    {
      id: "age",
      label: "Current age",
      suffix: "years",
      min: 15,
      max: 59,
      integer: true,
      default: "30",
    },
    {
      id: "retire",
      label: "Retirement age",
      suffix: "years",
      min: 16,
      max: 60,
      integer: true,
      default: "58",
    },
    rupees("balance", "Current EPF balance", {
      exclusiveMin: false,
      default: "0",
    }),
    percent("growth", "Yearly salary increase", { default: "5", max: 30 }),
    percent("rate", "EPF interest rate", {
      default: String(EPF_RATE),
      max: 20,
      suffix: "% p.a.",
      hint: `${EPF_RATE}% was declared for ${EPF_RATE_FY}. EPFO declares a new rate each year.`,
    }),
    percent("employee", "Your contribution", {
      default: "12",
      hint: "12% is the statutory rate. Anything above it is Voluntary PF (VPF).",
    }),
    {
      id: "employerBasis",
      label: "Employer contributes on",
      kind: "select",
      default: "full",
      options: [
        { value: "full", label: "Full basic + DA" },
        { value: "ceiling", label: "Wage ceiling only" },
      ],
    },
    rupees("ceiling", "EPF/EPS wage ceiling", {
      default: String(EPF_WAGE_CEILING),
      hint: "₹25,000 a month from 17 September 2026 (₹15,000 before). EPS gets 8.33% of pay up to this ceiling.",
    }),
  ],
  (n, c) => {
    const r = onField("retire", () =>
      f.epf({
        monthlyWage: n.wage,
        currentAge: n.age,
        retirementAge: n.retire,
        openingBalance: n.balance,
        salaryGrowth: n.growth,
        annualRate: n.rate,
        employeePercent: n.employee,
        employerOnFullWage: c.employerBasis !== "ceiling",
        wageCeiling: n.ceiling,
      }),
    );
    const m = r.firstMonth;
    return {
      rows: [
        {
          label: "EPF corpus at retirement",
          value: money(r.corpus),
          primary: true,
        },
        { label: "Your contributions", value: money(r.totalEmployee) },
        {
          label: "Employer contributions to EPF",
          value: money(r.totalEmployer),
        },
        { label: "Interest earned", value: money(r.interest) },
        {
          label: "Employer contributions to EPS (pension)",
          value: money(r.totalEps),
        },
        {
          label: "This month: you / employer EPF / EPS",
          value: `${formatINR(m.employee)} / ${formatINR(m.epf)} / ${formatINR(m.eps)}`,
        },
      ],
      steps: [
        `Your share = ${formatINR(n.wage)} × ${num(n.employee)}% = ${formatINR(m.employee)}`,
        `EPS = 8.33% × min(${formatINR(n.wage)}, ${formatINR(n.ceiling)}) = ${formatINR(m.eps, 2)}`,
        `Employer EPF = 12% of ${c.employerBasis === "ceiling" ? "capped wage" : "wage"} − EPS = ${formatINR(m.total, 2)} − ${formatINR(m.eps, 2)} = ${formatINR(m.epf, 2)}`,
        `Interest is ${num(n.rate)}% ÷ 12 a month on the running balance, credited at the end of each year`,
      ],
      breakdown: {
        title: "Corpus at retirement",
        parts: [
          {
            label: "Opening balance",
            value: n.balance,
            display: formatINR(n.balance),
          },
          {
            label: "Your contributions",
            value: r.totalEmployee,
            display: formatINR(r.totalEmployee),
          },
          {
            label: "Employer EPF",
            value: r.totalEmployer,
            display: formatINR(r.totalEmployer),
          },
          {
            label: "Interest",
            value: r.interest,
            display: formatINR(r.interest),
          },
        ],
      },
      table: {
        caption: "Year-by-year EPF balance",
        headers: [
          "Year",
          "Age",
          "Basic + DA",
          "You",
          "Employer EPF",
          "Interest",
          "Balance",
        ],
        rows: r.schedule.map((y) => [
          String(y.year),
          String(y.age),
          formatINR(y.monthlyWage),
          formatINR(y.employee),
          formatINR(y.employerEpf),
          formatINR(y.interest),
          formatINR(y.balance),
        ]),
      },
      note: "EPS money goes to your pension, not the EPF corpus above. Interest on your own contributions above ₹2.5 lakh a year (₹5 lakh where the employer does not contribute) is taxable.",
    };
  },
  { wage: "30000", age: "30", retire: "58", balance: "100000" },
);

// ---- Gratuity ---------------------------------------------------------------------

const gratuity = single(
  "Gratuity",
  [
    rupees("salary", "Last drawn monthly basic + DA", {
      placeholder: "50000",
      hint: "Not covered by the Act: use the average of the last 10 months.",
    }),
    {
      id: "years",
      label: "Years of service",
      suffix: "years",
      min: 0,
      max: 60,
      integer: true,
      placeholder: "10",
    },
    {
      id: "months",
      label: "Extra months",
      suffix: "months",
      min: 0,
      max: 11,
      integer: true,
      default: "0",
    },
    {
      id: "days",
      label: "Extra days",
      suffix: "days",
      min: 0,
      max: 30,
      integer: true,
      default: "0",
    },
    {
      id: "covered",
      label: "Employer covered by the Payment of Gratuity Act?",
      kind: "select",
      default: "yes",
      options: [
        { value: "yes", label: "Yes (10 or more employees): 15/26" },
        { value: "no", label: "No: 15/30" },
      ],
    },
    {
      id: "situation",
      label: "Situation",
      kind: "select",
      default: "regular",
      options: [
        {
          value: "regular",
          label: "Resignation or retirement (5 years needed)",
        },
        { value: "fixed-term", label: "Fixed-term employee (1 year needed)" },
        { value: "death", label: "Death or disablement (no minimum)" },
      ],
    },
    rupees("limit", "Tax-exempt limit", {
      default: String(GRATUITY_EXEMPT_LIMIT),
      hint: "₹20 lakh for non-government employees (lifetime). Government employees are fully exempt.",
    }),
  ],
  (n, c) => {
    const covered = c.covered !== "no";
    const r = f.gratuity({
      monthlySalary: n.salary,
      years: n.years,
      months: n.months,
      days: n.days,
      covered,
      exemptLimit: n.limit,
      situation: c.situation as f.GratuityCase,
    });
    if (!r.eligible)
      return {
        rows: [
          { label: "Gratuity payable", value: formatINR(0), primary: true },
          {
            label: "Eligibility",
            value: `Not eligible: needs ${r.minimumYears} years of continuous service`,
          },
        ],
        note: "Some courts have counted 4 years and 240 working days in the fifth year as 5 years of continuous service. Check with your employer.",
      };
    return {
      rows: [
        { label: "Gratuity payable", value: money(r.amount), primary: true },
        { label: "Years counted", value: `${r.countedYears}` },
        { label: "Tax-exempt", value: money(r.exempt) },
        { label: "Taxable", value: money(r.taxable) },
      ],
      steps: [
        covered
          ? `Service of ${n.years} y ${n.months} m ${n.days} d counts as ${r.countedYears} years (a part-year of more than 6 months counts as a full year)`
          : `Only completed years count: ${r.countedYears}`,
        `Gratuity = ${formatINR(n.salary)} × 15 ÷ ${r.divisor} × ${r.countedYears} = ${formatINR(r.amount)}`,
        `Exempt = lower of ${formatINR(r.amount)} and ${formatINR(n.limit)} = ${formatINR(r.exempt)}`,
      ],
      note: `Rules last reviewed ${lastReviewed}. Under the Act, an employer need not pay more than the notified ceiling (₹20 lakh), though many pay more by contract.`,
    };
  },
  { salary: "50000", years: "10", months: "7" },
);

// ---- Professional tax -----------------------------------------------------------------

const stateInput: SelectInput = {
  id: "state",
  label: "State",
  kind: "select",
  default: "maharashtra",
  options: ptStates.map((s) => ({ value: s.id, label: s.name })),
};

const professionalTax = single(
  "Professional Tax",
  [
    stateInput,
    rupees("salary", "Gross monthly salary", {
      exclusiveMin: false,
      placeholder: "40000",
    }),
    {
      id: "gender",
      label: "Gender",
      kind: "select",
      default: "male",
      hint: "Only Maharashtra in this list has a different slab for women.",
      options: [
        { value: "male", label: "Male / other" },
        { value: "female", label: "Female" },
      ],
    },
  ],
  (n, c) => {
    const r = f.professionalTax(c.state, n.salary, c.gender === "female");
    const rows = [
      {
        label: "Professional tax per year",
        value: formatINR(r.annual),
        primary: true,
      },
      r.state.basis === "half-yearly"
        ? { label: "Per half-year", value: formatINR(r.halfYearly ?? 0) }
        : {
            label: "Per month",
            value: formatINR(r.monthly, r.state.basis === "annual" ? 2 : 0),
          },
    ];
    if (r.state.basis === "monthly" && r.february !== r.monthly)
      rows.push({ label: "In February", value: formatINR(r.february) });
    return {
      rows,
      steps: [
        r.state.basis === "half-yearly"
          ? `Half-yearly salary = ${formatINR(n.salary)} × 6 = ${formatINR(n.salary * 6)} → ${formatINR(r.halfYearly ?? 0)} per half-year`
          : r.state.basis === "annual"
            ? `Annual salary = ${formatINR(n.salary)} × 12 = ${formatINR(n.salary * 12)} → ${formatINR(r.annual)} a year`
            : `Monthly slab for ${formatINR(n.salary)}: ${formatINR(r.monthly)}`,
        `Annual total, capped at ${formatINR(PT_ANNUAL_CAP)}: ${formatINR(r.annual)}`,
      ],
      note: `${r.state.note} Slabs last reviewed ${lastReviewed}; states revise them, so check your state's commercial tax website. Professional tax is deductible from salary income under the old and new regimes.`,
    };
  },
  { state: "maharashtra", salary: "40000" },
);

// ---- TDS --------------------------------------------------------------------------

const tdsInputs: InputSpec[] = [
  {
    id: "section",
    label: "Payment type",
    kind: "select",
    default: "194j-professional",
    options: tdsSections.map((s) => ({
      value: s.id,
      label: `${s.oldSection}: ${s.label}`,
    })),
  },
  rupees("amount", "Amount of this payment", {
    hint: "For rent, enter the rent for one month.",
  }),
  rupees("total", "Total paid to this payee this FY", {
    optional: true,
    hint: "Including this payment. Leave empty if this is the only payment.",
  }),
  {
    id: "pan",
    label: "Has the payee given a PAN?",
    kind: "select",
    default: "yes",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No (higher rate applies)" },
    ],
  },
  percent("rate", "TDS rate override", {
    optional: true,
    hint: "Leave empty to use the standard rate for the payment type, or enter a lower-deduction certificate rate.",
  }),
];

const tds = single(
  "TDS",
  tdsInputs,
  (n, c) => {
    const r = onField("total", () =>
      f.tds({
        sectionId: c.section,
        amount: n.amount,
        fyTotal: n.total,
        hasPan: c.pan !== "no",
        rate: n.rate,
      }),
    );
    const s = r.section;
    return {
      rows: [
        { label: "TDS to deduct", value: formatINR(r.tds, 2), primary: true },
        { label: "Net payment to payee", value: formatINR(r.net, 2) },
        {
          label: "Rate applied",
          value: r.applies ? pct(r.appliedRate) : "Not applicable",
        },
        { label: "Threshold", value: s.thresholdText },
        {
          label: "Section",
          value: `${s.oldSection} (1961 Act) → ${s.newRef} (2025 Act)`,
        },
      ],
      steps: [
        r.reason,
        ...(r.applies
          ? [
              `TDS = ${formatINR(r.taxableAmount, 2)} × ${pct(r.appliedRate)} = ${formatINR(r.tds, 2)}`,
            ]
          : []),
        ...(c.pan === "no"
          ? [
              `Without PAN, TDS is the higher of the normal rate and ${pct(s.noPanRate)} (old section 206AA, now section 397(2)).`,
            ]
          : []),
      ],
      note: `Rates and thresholds for ${TDS_FY}, last reviewed ${lastReviewed}. TDS on salary works differently: use the income tax calculator. Once a yearly threshold is crossed, TDS is also due on earlier payments in the year.`,
    };
  },
  { section: "194j-professional", amount: "60000" },
);

// ---- Leave encashment -------------------------------------------------------------------

const leaveEncashment = single(
  "Leave Encashment",
  [
    rupees("salary", "Monthly basic + DA", { placeholder: "60000" }),
    {
      id: "days",
      label: "Leave days to encash",
      suffix: "days",
      min: 1,
      max: 1000,
      placeholder: "100",
    },
    {
      id: "divisor",
      label: "Per-day salary",
      kind: "select",
      default: "30",
      options: [
        { value: "30", label: "Monthly salary ÷ 30" },
        { value: "26", label: "Monthly salary ÷ 26 (working days)" },
      ],
    },
    {
      id: "employer",
      label: "Employer",
      kind: "select",
      default: "private",
      options: [
        { value: "private", label: "Private or PSU (non-government)" },
        { value: "government", label: "Central or state government" },
      ],
    },
    rupees("average", "Average monthly salary, last 10 months", {
      optional: true,
      hint: "For the tax exemption. Leave empty to use the salary above.",
    }),
    {
      id: "years",
      label: "Completed years of service",
      suffix: "years",
      min: 0,
      max: 60,
      integer: true,
      optional: true,
      hint: "Leave credit for the exemption is at most 30 days per year.",
    },
    rupees("limit", "Tax-exempt limit", {
      default: String(LEAVE_ENCASHMENT_EXEMPT_LIMIT),
      hint: "₹25 lakh (lifetime) for non-government employees, from 1 April 2023.",
    }),
  ],
  (n, c) => {
    const r = f.leaveEncashment({
      monthlySalary: n.salary,
      leaveDays: n.days,
      divisor: Number(c.divisor),
      averageSalary: n.average,
      years: n.years,
      exemptLimit: n.limit,
      government: c.employer === "government",
    });
    const rows = [
      { label: "Leave encashment", value: money(r.amount), primary: true },
      {
        label: "Per-day salary",
        value: formatINR(n.salary / Number(c.divisor), 2),
      },
      {
        label: "Tax-exempt (on retirement or resignation)",
        value: money(r.exempt),
      },
      { label: "Taxable", value: money(r.taxable) },
    ];
    const steps = [
      `Encashment = ${formatINR(n.salary)} ÷ ${c.divisor} × ${num(n.days)} days = ${formatINR(r.amount)}`,
    ];
    if (r.limits)
      steps.push(
        `Exempt = least of: actual ${formatINR(r.amount)}, limit ${formatINR(r.limits.exemptLimit)}, 10 months' average salary ${formatINR(r.limits.tenMonths)}, cash value of ${num(r.limits.creditDays)} days' leave credit ${formatINR(r.limits.cashEquivalent)}`,
      );
    else steps.push("Government employees: fully exempt on retirement.");
    return {
      rows,
      steps,
      note: "Leave encashed while still in service is fully taxable as salary. The exemption applies only on retirement or leaving the job.",
    };
  },
  { salary: "60000", days: "100", years: "10" },
);

// ---- Inflation ---------------------------------------------------------------------------

const inflationRate = percent("inflation", "Inflation rate", {
  default: "6",
  min: -49,
  max: 100,
  suffix: "% a year",
  hint: "India's CPI inflation target is 4% (±2%). Use your own estimate for long periods.",
});

const inflation: FormulaSpec = {
  title: "Inflation",
  modeLegend: "What do you want to find?",
  modes: [
    {
      id: "future",
      label: "Future cost",
      inputs: [rupees("amount", "Cost today"), inflationRate, yearsInput()],
      compute: (n) => {
        const v = f.futureCost(n.amount, n.inflation, n.years);
        return {
          rows: [
            {
              label: `Cost after ${num(n.years)} years`,
              value: money(v),
              primary: true,
            },
            { label: "Increase", value: money(v - n.amount) },
            { label: "Price multiple", value: `${num(v / n.amount, 2)}×` },
          ],
          steps: [
            `Future cost = ${formatINR(n.amount)} × (1 + ${num(n.inflation)}%)^${num(n.years)} = ${formatINR(v)}`,
          ],
        };
      },
      example: { amount: "100000", years: "10" },
    },
    {
      id: "value",
      label: "Value in today's money",
      inputs: [rupees("amount", "Future amount"), inflationRate, yearsInput()],
      compute: (n) => {
        const v = f.presentValue(n.amount, n.inflation, n.years);
        return {
          rows: [
            { label: "Worth in today's money", value: money(v), primary: true },
            {
              label: "Purchasing power lost",
              value: pct((1 - v / n.amount) * 100),
            },
          ],
          steps: [
            `Today's value = ${formatINR(n.amount)} ÷ (1 + ${num(n.inflation)}%)^${num(n.years)} = ${formatINR(v)}`,
          ],
          note: "Also works backwards: ₹X today was worth this much N years ago, at the same inflation rate.",
        };
      },
      example: { amount: "100000", years: "10" },
    },
  ],
};

// ---- CAGR --------------------------------------------------------------------------------

const cagr: FormulaSpec = {
  title: "CAGR",
  modeLegend: "What do you want to find?",
  modes: [
    {
      id: "rate",
      label: "CAGR",
      inputs: [
        rupees("start", "Starting value"),
        rupees("end", "Ending value", { exclusiveMin: false }),
        yearsInput(),
      ],
      compute: (n) => {
        const rate = onField("start", () => f.cagr(n.start, n.end, n.years));
        return {
          rows: [
            { label: "CAGR", value: pct(rate), primary: true },
            {
              label: "Absolute return",
              value: pct(((n.end - n.start) / n.start) * 100),
            },
            { label: "Growth multiple", value: `${num(n.end / n.start, 2)}×` },
          ],
          steps: [
            `CAGR = (${formatINR(n.end)} ÷ ${formatINR(n.start)})^(1 ÷ ${num(n.years)}) − 1 = ${pct(rate)}`,
          ],
        };
      },
      example: { start: "100000", end: "200000", years: "5" },
    },
    {
      id: "future",
      label: "Future value from CAGR",
      inputs: [
        rupees("start", "Starting value"),
        {
          id: "rate",
          label: "CAGR",
          suffix: "%",
          min: -99.99,
          max: 1000,
          placeholder: "12",
        },
        yearsInput(),
      ],
      compute: (n) => {
        const v = f.futureFromCagr(n.start, n.rate, n.years);
        return {
          rows: [
            { label: "Future value", value: money(v), primary: true },
            { label: "Gain", value: money(v - n.start) },
          ],
          steps: [
            `FV = ${formatINR(n.start)} × (1 + ${num(n.rate)}%)^${num(n.years)} = ${formatINR(v)}`,
          ],
        };
      },
      example: { start: "100000", rate: "12", years: "10" },
    },
  ],
};

// ---- ROI ------------------------------------------------------------------------------

const roi = single(
  "ROI",
  [
    rupees("invested", "Amount invested"),
    rupees("returned", "Final value (amount returned)", {
      exclusiveMin: false,
    }),
    {
      ...yearsInput("years", "Holding period"),
      optional: true,
      hint: "Optional. Needed for annualised ROI.",
    },
  ],
  (n) => {
    const r = f.roi(n.invested, n.returned, n.years);
    const rows = [
      { label: "ROI", value: pct(r.simple), primary: true },
      { label: r.gain < 0 ? "Loss" : "Gain", value: money(Math.abs(r.gain)) },
    ];
    const steps = [
      `ROI = (${formatINR(n.returned)} − ${formatINR(n.invested)}) ÷ ${formatINR(n.invested)} × 100 = ${pct(r.simple)}`,
    ];
    if (r.annualised !== undefined) {
      rows.push({ label: "Annualised ROI", value: pct(r.annualised) });
      steps.push(
        `Annualised = (${formatINR(n.returned)} ÷ ${formatINR(n.invested)})^(1 ÷ ${num(n.years)}) − 1 = ${pct(r.annualised)}`,
      );
    }
    return { rows, steps };
  },
  { invested: "100000", returned: "150000", years: "3" },
);

export const financeMoreSpecs: Record<string, FormulaSpec> = {
  "loan-eligibility-calculator": loanEligibility,
  "ppf-calculator": ppf,
  "discount-calculator": discount,
  "profit-and-loss-calculator": profitLoss,
  "epf-calculator": epf,
  "gratuity-calculator": gratuity,
  "professional-tax-calculator": professionalTax,
  "tds-calculator": tds,
  "leave-encashment-calculator": leaveEncashment,
  "inflation-calculator": inflation,
  "cagr-calculator": cagr,
  "roi-calculator": roi,
};
