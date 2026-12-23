import type { CalculatorDefinition } from "../types";

const tdsFaq = {
  question: "Is FD and RD interest taxable?",
  answer:
    "Yes. Interest is added to your income and taxed at your slab rate. Banks deduct TDS when interest crosses the yearly threshold unless you submit Form 15G/15H where eligible. The calculator shows pre-tax maturity.",
};

export const depositCalculators: CalculatorDefinition[] = [
  {
    slug: "fd-calculator",
    category: "finance",
    title: "FD Calculator",
    description:
      "Fixed deposit maturity amount and interest with quarterly or other compounding.",
    keywords: ["fd", "fixed deposit", "bank", "maturity", "term deposit"],
    status: "available",
    seo: {
      title: "FD Calculator - Fixed Deposit Maturity and Interest",
      metaDescription:
        "Calculate your fixed deposit maturity amount and interest. Choose quarterly, monthly, half-yearly, yearly or simple interest and set the tenure in years, months and days.",
    },
    content: {
      intro:
        "Most Indian banks compound fixed deposit interest quarterly. Enter your deposit, rate and tenure to estimate the maturity value before tax.",
      formulas: [
        {
          label: "Compound FD",
          expression: "A = P × (1 + r ÷ n)^(n × t)",
          explanation:
            "n = 4 for quarterly compounding; t is the tenure in years.",
        },
        {
          label: "Simple interest FD",
          expression: "A = P × (1 + r × t)",
          explanation: "Used by some banks for short deposits.",
        },
      ],
      example: {
        title: "Example: ₹1,00,000 at 7% for 2 years, compounded quarterly",
        steps: [
          "r ÷ n = 0.07 ÷ 4 = 0.0175; n × t = 8",
          "A = 1,00,000 × 1.0175⁸ ≈ ₹1,14,888",
          "Interest ≈ ₹14,888",
        ],
      },
      faq: [
        tdsFaq,
        {
          question: "Why is my bank's figure slightly different?",
          answer:
            "Banks may count exact days, treat broken quarters with simple interest or round each quarter. Expect small differences; your bank's deposit receipt is final.",
        },
        {
          question: "Do senior citizens get more?",
          answer:
            "Many banks offer senior citizens an extra 0.25%–0.50%. Enter the rate your bank offers you.",
        },
      ],
    },
    related: [
      "rd-calculator",
      "compound-interest-calculator",
      "ppf-calculator",
      "sip-calculator",
      "tds-calculator",
    ],
  },
  {
    slug: "rd-calculator",
    category: "finance",
    title: "RD Calculator",
    description: "Recurring deposit maturity value for monthly deposits.",
    keywords: [
      "rd",
      "recurring deposit",
      "bank",
      "post office",
      "monthly deposit",
    ],
    status: "available",
    seo: {
      title: "RD Calculator - Recurring Deposit Maturity Amount",
      metaDescription:
        "Calculate the maturity amount of a recurring deposit. Enter your monthly deposit, interest rate and tenure to see total deposits and interest earned.",
    },
    content: {
      intro:
        "A recurring deposit (RD) lets you save a fixed amount every month at a fixed rate. Banks compound RD interest quarterly, and each instalment earns interest for the time it stays deposited.",
      formulas: [
        {
          label: "RD maturity",
          expression: "M = Σ R × (1 + r ÷ 4)^(k ÷ 3),  k = n, n − 1, …, 1",
          explanation:
            "R is the monthly deposit, r the yearly rate as a decimal and k the months each instalment remains until maturity.",
        },
      ],
      example: {
        title: "Example: ₹5,000 a month for 2 years at 7%",
        steps: [
          "24 deposits, total ₹1,20,000",
          "Maturity ≈ ₹1,29,099",
          "Interest earned ≈ ₹9,099",
        ],
      },
      faq: [
        tdsFaq,
        {
          question: "What if I miss an instalment?",
          answer:
            "Banks usually charge a small penalty for late instalments, and several missed instalments can close the RD early. Check your bank's terms.",
        },
      ],
    },
    related: [
      "fd-calculator",
      "sip-calculator",
      "ppf-calculator",
      "compound-interest-calculator",
    ],
  },
];
