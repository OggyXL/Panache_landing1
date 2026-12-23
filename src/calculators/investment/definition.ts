import type { CalculatorDefinition } from "../types";

const marketFaq = {
  question: "Are these returns guaranteed?",
  answer:
    "No. Mutual fund and equity returns vary from year to year and can be negative. The calculator assumes a constant return to give a rough projection; past returns do not guarantee future results.",
};

export const investmentCalculators: CalculatorDefinition[] = [
  {
    slug: "sip-calculator",
    category: "finance",
    title: "SIP Calculator",
    description:
      "Estimate the future value of a monthly SIP, with optional yearly step-up.",
    keywords: [
      "sip",
      "mutual fund",
      "systematic investment plan",
      "step up sip",
      "investment",
      "returns",
    ],
    status: "available",
    seo: {
      title: "SIP Calculator - Mutual Fund SIP Returns with Step-up",
      metaDescription:
        "Estimate how much your monthly SIP could grow to. Enter the amount, expected return and years, add an optional yearly step-up and see a year-by-year projection.",
    },
    content: {
      intro:
        "A systematic investment plan (SIP) invests a fixed amount every month. Regular investing plus compounding can build a large corpus over time; this calculator projects the value at a constant expected return.",
      formulas: [
        {
          label: "SIP future value",
          expression: "FV = P × ((1 + i)ⁿ − 1) ÷ i × (1 + i)",
          explanation:
            "P is the monthly instalment, i the monthly rate (annual return ÷ 12 ÷ 100) and n the number of months. Instalments are assumed at the start of each month.",
        },
      ],
      example: {
        title: "Example: ₹10,000 a month for 10 years at 12%",
        steps: [
          "i = 12 ÷ 12 ÷ 100 = 0.01; n = 120",
          "FV = 10,000 × (1.01¹²⁰ − 1) ÷ 0.01 × 1.01 ≈ ₹23,23,391",
          "Invested = ₹12,00,000, so estimated returns ≈ ₹11,23,391",
        ],
      },
      faq: [
        marketFaq,
        {
          question: "What is a step-up SIP?",
          answer:
            "A step-up (top-up) SIP raises your monthly instalment by a fixed percentage every year, usually in line with salary increases. Even a 10% yearly step-up can grow the final value substantially.",
        },
        {
          question: "Why does my fund's app show a different number?",
          answer:
            "Apps use actual NAVs and dates, and some convert annual returns to monthly rates differently. This calculator uses the common annual ÷ 12 convention.",
        },
      ],
    },
    related: [
      "lumpsum-calculator",
      "ppf-calculator",
      "fd-calculator",
      "cagr-calculator",
      "inflation-calculator",
      "rd-calculator",
    ],
  },
  {
    slug: "lumpsum-calculator",
    category: "finance",
    title: "Lumpsum Calculator",
    description: "Project the future value of a one-time investment.",
    keywords: [
      "lumpsum",
      "lump sum",
      "one time investment",
      "mutual fund",
      "returns",
    ],
    status: "available",
    seo: {
      title: "Lumpsum Calculator - One-time Investment Returns",
      metaDescription:
        "Estimate the future value of a one-time (lump sum) investment. Enter the amount, expected yearly return and time period to see the projected value and gains.",
    },
    content: {
      intro:
        "A lump-sum investment puts the whole amount to work at once. This calculator compounds it once a year at your expected return to project its future value.",
      formulas: [
        {
          label: "Future value",
          expression: "FV = P × (1 + r)ᵗ",
          explanation:
            "P is the amount invested, r the yearly return as a decimal and t the number of years.",
        },
      ],
      example: {
        title: "Example: ₹1,00,000 for 10 years at 12%",
        steps: [
          "FV = 1,00,000 × 1.12¹⁰ ≈ ₹3,10,585",
          "Estimated gains ≈ ₹2,10,585",
        ],
      },
      faq: [
        marketFaq,
        {
          question: "Lump sum or SIP?",
          answer:
            "A lump sum benefits most if markets rise after you invest; a SIP spreads purchases over time and reduces the risk of investing everything at a high point. Many investors combine both.",
        },
      ],
    },
    related: [
      "sip-calculator",
      "compound-interest-calculator",
      "fd-calculator",
      "cagr-calculator",
      "inflation-calculator",
    ],
  },
];
