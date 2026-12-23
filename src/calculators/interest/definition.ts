import type { CalculatorDefinition } from "../types";

const siFormula = {
  label: "Simple interest",
  expression: "SI = P × R × T ÷ 100;  Amount = P + SI",
  explanation:
    "P is the principal, R the yearly rate in percent and T the time in years.",
};
const ciFormula = {
  label: "Compound interest",
  expression: "A = P × (1 + r ÷ n)^(n × t);  CI = A − P",
  explanation:
    "r is the yearly rate as a decimal, n the number of times interest is compounded per year and t the time in years.",
};

const differenceFaq = {
  question: "What is the difference between simple and compound interest?",
  answer:
    "Simple interest is charged only on the original principal. Compound interest is charged on the principal plus interest already earned, so it grows faster. ₹1,00,000 at 10% for 3 years earns ₹30,000 simple interest but ₹33,100 compounded yearly.",
};

export const interestCalculators: CalculatorDefinition[] = [
  {
    slug: "interest-calculator",
    category: "finance",
    title: "Interest Calculator",
    description:
      "Calculate simple or compound interest and the final amount for any period.",
    keywords: [
      "interest",
      "simple interest",
      "compound interest",
      "si",
      "ci",
      "maturity",
    ],
    status: "available",
    seo: {
      title: "Interest Calculator - Simple and Compound Interest",
      metaDescription:
        "Free interest calculator for simple and compound interest. Enter the principal, rate and time to get the interest, final amount and a year-by-year table.",
    },
    content: {
      intro:
        "Switch between simple and compound interest to see how much interest a sum earns or costs over time, with a breakdown for each year.",
      formulas: [siFormula, ciFormula],
      example: {
        title: "Example: ₹1,00,000 at 10% for 3 years",
        steps: [
          "Simple: SI = 1,00,000 × 10 × 3 ÷ 100 = ₹30,000",
          "Compound yearly: A = 1,00,000 × 1.1³ = ₹1,33,100, so CI = ₹33,100",
          "Compounding earns ₹3,100 more over the 3 years",
        ],
      },
      faq: [
        differenceFaq,
        {
          question: "Can I enter a period in months?",
          answer:
            "Yes. Enter years and months separately; 18 months is 1 year and 6 months.",
        },
      ],
    },
    related: [
      "compound-interest-calculator",
      "simple-interest-calculator",
      "fd-calculator",
      "emi-calculator",
      "inflation-calculator",
    ],
  },
  {
    slug: "compound-interest-calculator",
    category: "finance",
    title: "Compound Interest Calculator",
    description:
      "Compound interest with yearly, half-yearly, quarterly, monthly or daily compounding.",
    keywords: [
      "compound interest",
      "ci",
      "compounding",
      "interest on interest",
      "effective rate",
    ],
    status: "available",
    seo: {
      title: "Compound Interest Calculator - Daily, Monthly, Quarterly",
      metaDescription:
        "Calculate compound interest with yearly, half-yearly, quarterly, monthly or daily compounding. See the final amount, effective annual rate and growth each year.",
    },
    content: {
      intro:
        "Compound interest earns interest on previously earned interest. The more often it compounds, the faster your money grows; the effective annual rate shows the true yearly return.",
      formulas: [
        ciFormula,
        {
          label: "Effective annual rate",
          expression: "EAR = (1 + r ÷ n)ⁿ − 1",
          explanation:
            "The equivalent rate if interest were compounded once a year.",
        },
      ],
      example: {
        title: "Example: ₹1,00,000 at 8% for 5 years, compounded quarterly",
        steps: [
          "r ÷ n = 0.08 ÷ 4 = 0.02; n × t = 4 × 5 = 20",
          "A = 1,00,000 × 1.02²⁰ = ₹1,48,594.74",
          "Compound interest = ₹48,594.74",
          "Effective annual rate = 1.02⁴ − 1 ≈ 8.243%",
        ],
      },
      faq: [
        differenceFaq,
        {
          question: "Does compounding more often make a big difference?",
          answer:
            "It helps, but with diminishing returns. At 8%, yearly compounding gives an effective 8%, quarterly about 8.24% and daily about 8.33%.",
        },
      ],
    },
    related: [
      "interest-calculator",
      "simple-interest-calculator",
      "fd-calculator",
      "lumpsum-calculator",
      "cagr-calculator",
    ],
  },
  {
    slug: "simple-interest-calculator",
    category: "finance",
    title: "Simple Interest Calculator",
    description:
      "Simple interest and total amount from principal, rate and time.",
    keywords: ["simple interest", "si", "prt", "interest"],
    status: "available",
    seo: {
      title: "Simple Interest Calculator - SI = P × R × T ÷ 100",
      metaDescription:
        "Calculate simple interest and the total amount from principal, rate and time using SI = PRT/100, with step-by-step working and a yearly breakdown.",
    },
    content: {
      intro:
        "Simple interest is charged only on the original principal, so the interest is the same every year. It is common for short-term loans and in school maths.",
      formulas: [siFormula],
      example: {
        title: "Example: ₹50,000 at 7% for 3 years",
        steps: [
          "SI = 50,000 × 7 × 3 ÷ 100 = ₹10,500",
          "Amount = 50,000 + 10,500 = ₹60,500",
        ],
      },
      faq: [
        differenceFaq,
        {
          question: "How do I find the rate or time from simple interest?",
          answer:
            "Rearrange the formula: R = (SI × 100) ÷ (P × T) and T = (SI × 100) ÷ (P × R).",
        },
      ],
    },
    related: [
      "interest-calculator",
      "compound-interest-calculator",
      "personal-loan-calculator",
      "percentage-calculator",
    ],
  },
];
