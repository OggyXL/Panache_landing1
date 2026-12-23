import type { CalculatorDefinition, FaqItem } from "../types";
import { TAX_RULES } from "./rules";

const fy = TAX_RULES.label;
const rs = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;
const N = TAX_RULES.newRegime;
const O = TAX_RULES.oldRegime;

const newSlabText = N.slabs
  .map((s, i) => {
    const from = i === 0 ? 0 : N.slabs[i - 1].upTo;
    return s.upTo === Infinity
      ? `above ${rs(from)}: ${s.rate}%`
      : `${rs(from)}–${rs(s.upTo)}: ${s.rate}%`;
  })
  .join("; ");

const oldSlabText = O.slabs.below60
  .map((s, i) => {
    const from = i === 0 ? 0 : O.slabs.below60[i - 1].upTo;
    return s.upTo === Infinity
      ? `above ${rs(from)}: ${s.rate}%`
      : `${rs(from)}–${rs(s.upTo)}: ${s.rate}%`;
  })
  .join("; ");

const regimeFaq: FaqItem[] = [
  {
    question: `What are the new regime tax slabs for ${fy}?`,
    answer: `${newSlabText}. Budget 2026 kept these slabs unchanged from FY 2025-26. The same slabs apply at every age.`,
  },
  {
    question: `What are the old regime tax slabs for ${fy}?`,
    answer: `For individuals below 60: ${oldSlabText}. The tax-free limit is ${rs(O.slabs.senior[0].upTo)} for senior citizens (60–79) and ${rs(O.slabs.superSenior[0].upTo)} for super senior citizens (80+).`,
  },
  {
    question: "Is income up to ₹12 lakh really tax-free?",
    answer: `In the new regime, yes: the section 87A rebate of up to ${rs(N.maxRebate)} cancels the tax when taxable income is ${rs(N.rebateLimit)} or less. Salaried people also get the ${rs(N.standardDeduction)} standard deduction, so a salary of up to ₹12,75,000 pays no tax. Just above the limit, marginal relief caps the tax at the income above ₹12 lakh. The rebate does not apply to special-rate income such as capital gains.`,
  },
  {
    question: "Which income is not covered?",
    answer:
      "The calculator covers salary, pension and other income taxed at slab rates for resident individuals. Capital gains, lottery winnings and other special-rate income, as well as HUFs, firms and non-residents, are not covered.",
  },
];

const taxFormulas = [
  {
    label: "Taxable income",
    expression:
      "Taxable income = gross income − standard deduction − allowed deductions",
    explanation: `Standard deduction on salary: ${rs(N.standardDeduction)} (new) or ${rs(O.standardDeduction)} (old). Most deductions such as 80C, 80D and HRA are only allowed in the old regime.`,
  },
  {
    label: "Tax payable",
    expression: "Tax = (slab tax − 87A rebate + surcharge) × (1 + 4% cess)",
    explanation:
      "Surcharge applies above ₹50 lakh (10%), ₹1 crore (15%), ₹2 crore (25%) and ₹5 crore (37% in the old regime; capped at 25% in the new regime), with marginal relief.",
  },
];

export const incomeTaxCalculator: CalculatorDefinition = {
  slug: "income-tax-calculator",
  category: "finance",
  title: "Income Tax Calculator",
  description: `Calculate income tax for ${fy} under the new or old regime, with slab-wise breakdown.`,
  keywords: [
    "income tax",
    "tax",
    "itr",
    "tax slab",
    "new regime",
    "old regime",
    "87a",
    "salary tax",
  ],
  status: "available",
  seo: {
    title: `Income Tax Calculator ${fy} - New and Old Regime`,
    metaDescription: `Calculate your income tax for ${fy} (AY 2027-28) under the new or old regime. See taxable income, slab-wise tax, 87A rebate, surcharge and 4% cess.`,
  },
  content: {
    intro: `Work out your income tax for ${fy} (1 April 2026 – 31 March 2027) as a resident individual. The new regime is the default; choose the old regime to claim deductions such as 80C, 80D, HRA and home loan interest.`,
    formulas: taxFormulas,
    example: {
      title: "Example: ₹15,00,000 salary, new regime, no other deductions",
      steps: [
        "Taxable income = 15,00,000 − 75,000 = ₹14,25,000",
        "Slab tax = 0 + 20,000 (5%) + 40,000 (10%) + 33,750 (15% on ₹2,25,000) = ₹93,750",
        "No rebate, as taxable income is above ₹12,00,000",
        "Cess 4% = ₹3,750, so total tax = ₹97,500",
      ],
    },
    faq: regimeFaq,
  },
  related: [
    "old-vs-new-tax-regime-calculator",
    "in-hand-salary-calculator",
    "hra-calculator",
    "tds-calculator",
    "salary-calculator",
  ],
};

export const regimeComparisonCalculator: CalculatorDefinition = {
  slug: "old-vs-new-tax-regime-calculator",
  category: "finance",
  title: "Old vs New Tax Regime Calculator",
  description: `Compare your tax under the old and new regimes for ${fy} and see which saves more.`,
  keywords: [
    "old vs new regime",
    "tax regime",
    "regime comparison",
    "income tax",
    "which regime",
    "115bac",
  ],
  status: "available",
  seo: {
    title: `Old vs New Tax Regime Calculator ${fy}`,
    metaDescription: `Compare income tax under the old and new regimes for ${fy}. Enter your salary and deductions to see both tax amounts side by side and which regime saves more.`,
  },
  content: {
    intro:
      "The new regime has lower rates and a bigger rebate but allows few deductions. The old regime has higher rates but lets you claim 80C, 80D, HRA, home loan interest and more. Enter your figures to see which costs less.",
    formulas: taxFormulas,
    example: {
      title:
        "Example: ₹15,00,000 salary with ₹3,75,000 of old-regime deductions",
      steps: [
        "Deductions: 80C ₹1,50,000, 80D ₹25,000, home loan interest ₹2,00,000",
        "New regime: taxable ₹14,25,000, tax ₹97,500",
        "Old regime: taxable 15,00,000 − 50,000 − 3,75,000 = ₹10,75,000, tax ₹1,40,400",
        "The new regime saves ₹42,900",
      ],
    },
    faq: [
      {
        question: "Can salaried employees switch regimes every year?",
        answer:
          "Yes. Individuals without business income can choose the regime each year when filing the return. Those with business or professional income have limited options to switch back.",
      },
      {
        question: "Roughly when is the old regime better?",
        answer:
          "Only when your deductions are large. With the current slabs, most people need several lakh rupees of deductions — for example full 80C, 80D, home loan interest and a large HRA exemption — before the old regime wins. Always compare with your own figures.",
      },
      ...regimeFaq.slice(0, 2),
    ],
  },
  related: [
    "income-tax-calculator",
    "hra-calculator",
    "in-hand-salary-calculator",
    "home-loan-calculator",
    "ppf-calculator",
  ],
};

export const hraCalculator: CalculatorDefinition = {
  slug: "hra-calculator",
  category: "finance",
  title: "HRA Calculator",
  description:
    "Calculate the tax-exempt and taxable parts of your house rent allowance.",
  keywords: [
    "hra",
    "house rent allowance",
    "rent",
    "hra exemption",
    "10(13a)",
    "tax",
  ],
  status: "available",
  seo: {
    title: "HRA Calculator - House Rent Allowance Exemption",
    metaDescription: `Calculate how much of your house rent allowance is tax-exempt for ${fy}. Enter basic salary, HRA and rent to see exempt and taxable HRA in the old regime.`,
  },
  content: {
    intro: `If you receive HRA and pay rent, part of the HRA is exempt from tax in the old regime. From ${fy} the 50% limit applies to ${TAX_RULES.hraMetroCities.length} cities: ${TAX_RULES.hraMetroCities.join(", ")}.`,
    formulas: [
      {
        label: "HRA exemption — the least of",
        expression:
          "1. HRA received  2. Rent − 10% of (basic + DA)  3. 50% (metro) or 40% of (basic + DA)",
        explanation: "The rest of the HRA is added to taxable salary.",
      },
    ],
    example: {
      title:
        "Example: basic ₹50,000, HRA ₹20,000, rent ₹25,000 a month, metro city",
      steps: [
        "HRA received = ₹2,40,000 a year",
        "Rent − 10% of basic = 3,00,000 − 60,000 = ₹2,40,000",
        "50% of basic = ₹3,00,000",
        "Exempt HRA = least = ₹2,40,000; taxable HRA = ₹0",
      ],
    },
    faq: [
      {
        question: "Can I claim HRA in the new tax regime?",
        answer:
          "No. The HRA exemption is only available if you choose the old regime.",
      },
      {
        question: "What proof do I need?",
        answer:
          "Rent receipts or a rent agreement. If yearly rent is above ₹1,00,000, employers usually ask for the landlord's PAN.",
      },
      {
        question: "Can I claim HRA if I pay rent to my parents?",
        answer:
          "Yes, if you genuinely pay rent and they own the house; your parents must show the rent as income. You cannot claim HRA for rent paid to your spouse.",
      },
    ],
  },
  related: [
    "income-tax-calculator",
    "old-vs-new-tax-regime-calculator",
    "in-hand-salary-calculator",
    "salary-calculator",
  ],
};
