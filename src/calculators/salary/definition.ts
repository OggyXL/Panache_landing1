import { TAX_RULES } from "../income-tax/rules";
import type { CalculatorDefinition } from "../types";

export const inHandSalaryCalculator: CalculatorDefinition = {
  slug: "in-hand-salary-calculator",
  category: "finance",
  title: "In-hand Salary Calculator",
  description: `Take-home salary from CTC after PF, professional tax and income tax (${TAX_RULES.label}).`,
  keywords: [
    "in hand salary",
    "take home salary",
    "ctc",
    "net salary",
    "salary breakup",
    "pf",
    "salary",
  ],
  status: "available",
  seo: {
    title: `In-hand Salary Calculator - CTC to Take-home ${TAX_RULES.label}`,
    metaDescription: `Convert your CTC to monthly in-hand salary for ${TAX_RULES.label}. Accounts for PF, gratuity, professional tax and income tax under the new or old regime.`,
  },
  content: {
    intro:
      "Your CTC (cost to company) includes amounts you never receive as cash, such as the employer's PF contribution and gratuity. This calculator estimates the salary that actually reaches your bank account each month.",
    formulas: [
      {
        label: "Gross salary",
        expression: "Gross = CTC − employer PF − gratuity",
      },
      {
        label: "In-hand salary",
        expression:
          "In-hand = gross − employee PF − professional tax − income tax",
      },
      {
        label: "PF and gratuity",
        expression: "PF = 12% of basic (each side);  Gratuity ≈ 4.81% of basic",
        explanation:
          "With the wage ceiling option, PF is limited to 12% of ₹25,000 a month (₹3,000), the EPF wage ceiling from 17 September 2026 (₹15,000 before).",
      },
    ],
    example: {
      title: "Example: ₹12,00,000 CTC, basic 50%, PF 12%, new regime",
      steps: [
        "Basic = ₹6,00,000; employer PF = ₹72,000",
        "Gross salary = 12,00,000 − 72,000 = ₹11,28,000",
        "Taxable income = 11,28,000 − 75,000 = ₹10,53,000, so tax is nil after the 87A rebate",
        "In-hand = 11,28,000 − 72,000 (employee PF) − 2,500 (professional tax) = ₹10,53,500 a year",
        "Monthly in-hand ≈ ₹87,792",
      ],
    },
    faq: [
      {
        question: "Why is my in-hand salary so much lower than my CTC?",
        answer:
          "Employer PF and gratuity are part of CTC but are not paid monthly, and employee PF, professional tax and income tax are deducted from your gross pay. Variable pay or bonuses included in CTC are also paid only when earned.",
      },
      {
        question: "Is professional tax the same everywhere?",
        answer:
          "No. It is set by each state, is capped at ₹2,500 a year, and some states do not levy it. Enter the amount for your state, or 0.",
      },
      {
        question: "Does the calculator include bonuses and reimbursements?",
        answer:
          "No. It assumes a fixed salary structure of basic, HRA and special allowance. Bonuses, meal cards and other perks change both tax and take-home pay.",
      },
    ],
  },
  related: [
    "income-tax-calculator",
    "old-vs-new-tax-regime-calculator",
    "hra-calculator",
    "salary-calculator",
    "epf-calculator",
    "gratuity-calculator",
  ],
};

export const salaryCalculator: CalculatorDefinition = {
  slug: "salary-calculator",
  category: "finance",
  title: "Salary Calculator",
  description:
    "Convert salary between hourly, daily, weekly, monthly and yearly pay.",
  keywords: [
    "salary",
    "pay",
    "hourly rate",
    "annual salary",
    "monthly salary",
    "wage",
    "per hour",
  ],
  status: "available",
  seo: {
    title: "Salary Calculator - Hourly, Daily, Monthly and Yearly Pay",
    metaDescription:
      "Convert your pay between hourly, daily, weekly, monthly and yearly amounts based on your working hours and days, to compare job offers and freelance rates.",
  },
  content: {
    intro:
      "Compare offers and rates quoted in different periods. Enter an amount, how often it is paid and your working pattern to see the equivalent pay for every period.",
    formulas: [
      {
        label: "Yearly pay",
        expression: "Hourly × hours per day × days per week × 52",
      },
      {
        label: "Monthly and weekly",
        expression: "Monthly = yearly ÷ 12;  Weekly = yearly ÷ 52",
      },
    ],
    example: {
      title: "Example: ₹52,000 a month, 8 hours a day, 5 days a week",
      steps: [
        "Yearly = 52,000 × 12 = ₹6,24,000",
        "Weekly = 6,24,000 ÷ 52 = ₹12,000",
        "Daily = 12,000 ÷ 5 = ₹2,400",
        "Hourly = 2,400 ÷ 8 = ₹300",
      ],
    },
    faq: [
      {
        question: "Does this include paid leave and holidays?",
        answer:
          "It assumes you are paid for all 52 weeks of the year, which is typical for salaried jobs. For freelance work, reduce the days per week or raise your rate to cover unpaid time off.",
      },
      {
        question: "Is this gross or take-home pay?",
        answer:
          "It converts whatever amount you enter. To go from CTC to take-home pay, use the in-hand salary calculator.",
      },
    ],
  },
  related: [
    "in-hand-salary-calculator",
    "income-tax-calculator",
    "hra-calculator",
    "percentage-calculator",
  ],
};
