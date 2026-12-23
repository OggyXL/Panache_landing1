import type { CalculatorDefinition, FaqItem } from "../types";
import type { LoanPreset } from "./form";

const emiFormula = {
  label: "EMI (reducing balance)",
  expression: "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)",
  explanation:
    "P is the loan amount, r is the monthly interest rate (annual rate ÷ 12 ÷ 100) and n is the number of monthly instalments.",
};

const splitFormula = {
  label: "Interest and principal each month",
  expression: "Interest = balance × r;  Principal = EMI − interest",
  explanation:
    "Early instalments are mostly interest. As the balance falls, more of each EMI repays the principal.",
};

const commonFaq: FaqItem[] = [
  {
    question: "Why is most of my early EMI interest?",
    answer:
      "Interest is charged on the outstanding balance, which is highest at the start. As you repay principal, the interest part shrinks and the principal part grows, even though the EMI stays the same.",
  },
  {
    question: "Does prepaying reduce my total interest?",
    answer:
      "Yes. A part-prepayment lowers the outstanding balance, so less interest is charged from then on. You can then either reduce the EMI or finish the loan sooner; reducing the tenure usually saves more interest. Check your lender's prepayment charges first.",
  },
  {
    question: "Are processing fees and insurance included?",
    answer:
      "No. The calculator shows the EMI and interest on the loan amount only. Processing fees, insurance premiums and taxes on fees are extra and differ by lender.",
  },
];

interface LoanSpec {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  seoTitle: string;
  metaDescription: string;
  intro: string;
  preset: Omit<LoanPreset, "title">;
  example: {
    amount: string;
    rate: string;
    years: string;
    emi: string;
    interest: string;
    total: string;
  };
  faq: FaqItem[];
  related: string[];
}

const specs: LoanSpec[] = [
  {
    slug: "emi-calculator",
    title: "EMI Calculator",
    description:
      "Calculate the monthly EMI, total interest and repayment schedule for any loan.",
    keywords: [
      "emi",
      "loan",
      "instalment",
      "installment",
      "monthly payment",
      "amortisation",
    ],
    seoTitle: "EMI Calculator - Monthly Loan EMI with Amortisation Table",
    metaDescription:
      "Free EMI calculator. Enter the loan amount, interest rate and tenure to get your monthly EMI, total interest and a full year-by-year repayment schedule.",
    intro:
      "An EMI (equated monthly instalment) is the fixed amount you pay every month until a loan is repaid. Each EMI covers that month's interest plus part of the principal.",
    preset: {
      amountLabel: "Loan amount",
      amount: "10,00,000",
      rate: "10",
      tenure: "5",
    },
    example: {
      amount: "₹10,00,000",
      rate: "10%",
      years: "5",
      emi: "₹21,247",
      interest: "₹2,74,823",
      total: "₹12,74,823",
    },
    faq: [
      {
        question: "What affects my EMI?",
        answer:
          "Three things: the loan amount, the interest rate and the tenure. A larger loan or higher rate increases the EMI; a longer tenure lowers the EMI but increases the total interest you pay.",
      },
    ],
    related: [
      "home-loan-calculator",
      "car-loan-calculator",
      "personal-loan-calculator",
      "loan-calculator",
      "loan-eligibility-calculator",
      "simple-interest-calculator",
    ],
  },
  {
    slug: "loan-calculator",
    title: "Loan Calculator",
    description:
      "See the full repayment schedule, total interest and EMI for a loan.",
    keywords: [
      "loan",
      "repayment",
      "amortisation",
      "amortization",
      "schedule",
      "emi",
    ],
    seoTitle: "Loan Calculator - Repayment Schedule and Total Interest",
    metaDescription:
      "Free loan repayment calculator. Get the EMI, total interest, total amount payable and a month-by-month amortisation schedule for any loan amount and rate.",
    intro:
      "Use this loan calculator to see exactly how a loan is repaid: the monthly instalment, how much of each payment is interest, and the balance left after every month or year.",
    preset: {
      amountLabel: "Loan amount",
      amount: "20,00,000",
      rate: "9.5",
      tenure: "10",
    },
    example: {
      amount: "₹20,00,000",
      rate: "9.5%",
      years: "10",
      emi: "₹25,880",
      interest: "₹11,05,541",
      total: "₹31,05,541",
    },
    faq: [
      {
        question: "What is an amortisation schedule?",
        answer:
          "It is a table showing every instalment split into interest and principal, with the balance remaining afterwards. Tick 'Show month by month' to see each EMI.",
      },
    ],
    related: [
      "emi-calculator",
      "home-loan-calculator",
      "loan-eligibility-calculator",
      "compound-interest-calculator",
      "personal-loan-calculator",
    ],
  },
  {
    slug: "home-loan-calculator",
    title: "Home Loan Calculator",
    description:
      "Housing loan EMI, total interest and yearly repayment schedule.",
    keywords: [
      "home loan",
      "housing loan",
      "mortgage",
      "house",
      "property",
      "emi",
    ],
    seoTitle: "Home Loan EMI Calculator - Housing Loan EMI and Interest",
    metaDescription:
      "Calculate your home loan EMI, total interest and yearly principal and interest split. See how the rate and tenure change your housing loan repayments.",
    intro:
      "Home loans are large and long, so small changes in the interest rate or tenure make a big difference. See your EMI and how much interest you pay over the life of the loan.",
    preset: {
      amountLabel: "Home loan amount",
      amount: "50,00,000",
      rate: "8.5",
      tenure: "20",
    },
    example: {
      amount: "₹50,00,000",
      rate: "8.5%",
      years: "20",
      emi: "₹43,391",
      interest: "₹54,13,879",
      total: "₹1,04,13,879",
    },
    faq: [
      {
        question: "Can I claim tax benefits on a home loan?",
        answer:
          "In the old tax regime, interest on a self-occupied home loan is deductible up to ₹2,00,000 a year under section 24(b), and principal repayment counts towards the ₹1,50,000 limit under section 80C. These deductions are not available for a self-occupied house in the new regime.",
      },
      {
        question: "Fixed or floating rate?",
        answer:
          "Most Indian home loans are floating and linked to an external benchmark such as the repo rate, so the EMI or tenure can change when rates move. This calculator assumes the rate stays the same for the whole tenure.",
      },
    ],
    related: [
      "emi-calculator",
      "income-tax-calculator",
      "loan-eligibility-calculator",
      "loan-calculator",
      "hra-calculator",
    ],
  },
  {
    slug: "car-loan-calculator",
    title: "Car Loan Calculator",
    description:
      "Vehicle loan EMI, interest and repayment schedule for new or used cars.",
    keywords: ["car loan", "auto loan", "vehicle loan", "bike loan", "emi"],
    seoTitle: "Car Loan EMI Calculator - Auto Loan EMI and Interest",
    metaDescription:
      "Work out your car loan EMI, total interest and repayment schedule. Compare tenures and rates to choose an affordable vehicle loan for a new or used car.",
    intro:
      "Car loans are usually repaid over 3 to 7 years. Enter the amount you plan to borrow after your down payment to see the EMI and the real cost of the loan.",
    preset: {
      amountLabel: "Car loan amount",
      amount: "8,00,000",
      rate: "9",
      tenure: "5",
    },
    example: {
      amount: "₹8,00,000",
      rate: "9%",
      years: "5",
      emi: "₹16,607",
      interest: "₹1,96,401",
      total: "₹9,96,401",
    },
    faq: [
      {
        question: "How much down payment should I make?",
        answer:
          "Paying more upfront reduces the loan amount, the EMI and the total interest. Many buyers aim for at least 20% of the on-road price as a down payment.",
      },
    ],
    related: [
      "emi-calculator",
      "personal-loan-calculator",
      "loan-calculator",
      "fuel-cost-calculator",
      "loan-eligibility-calculator",
    ],
  },
  {
    slug: "personal-loan-calculator",
    title: "Personal Loan Calculator",
    description: "Personal loan EMI, total interest and repayment schedule.",
    keywords: ["personal loan", "unsecured loan", "emi", "instant loan"],
    seoTitle: "Personal Loan EMI Calculator - EMI, Interest and Schedule",
    metaDescription:
      "Calculate your personal loan EMI and the total interest payable. Enter the amount, interest rate and tenure to see a clear month-by-month repayment plan.",
    intro:
      "Personal loans are unsecured, so rates are usually higher than for home or car loans. Check the EMI and total interest before you borrow.",
    preset: {
      amountLabel: "Personal loan amount",
      amount: "5,00,000",
      rate: "11",
      tenure: "3",
    },
    example: {
      amount: "₹5,00,000",
      rate: "11%",
      years: "3",
      emi: "₹16,369",
      interest: "₹89,297",
      total: "₹5,89,297",
    },
    faq: [
      {
        question: "Is the flat rate the same as the reducing rate?",
        answer:
          "No. Some lenders quote a flat rate, charged on the original amount for the whole tenure. This calculator uses the reducing-balance method, which is how most bank EMIs work. A flat rate of 10% costs much more than a reducing rate of 10%.",
      },
    ],
    related: [
      "emi-calculator",
      "loan-calculator",
      "car-loan-calculator",
      "simple-interest-calculator",
      "loan-eligibility-calculator",
    ],
  },
];

export const loanPresets: Record<string, LoanPreset> = Object.fromEntries(
  specs.map((s) => [s.slug, { ...s.preset, title: s.title }]),
);

export const loanCalculators: CalculatorDefinition[] = specs.map((s) => ({
  slug: s.slug,
  category: "finance",
  title: s.title,
  description: s.description,
  keywords: s.keywords,
  status: "available",
  seo: { title: s.seoTitle, metaDescription: s.metaDescription },
  content: {
    intro: s.intro,
    formulas: [emiFormula, splitFormula],
    example: {
      title: `Example: ${s.example.amount} at ${s.example.rate} for ${s.example.years} years`,
      steps: [
        `P = ${s.example.amount}, r = ${s.example.rate} ÷ 12 ÷ 100, n = ${Number(s.example.years) * 12} months`,
        `EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1) ≈ ${s.example.emi}`,
        `Total payment ≈ ${s.example.total}`,
        `Total interest ≈ ${s.example.interest}`,
      ],
    },
    faq: [...s.faq, ...commonFaq],
  },
  related: s.related,
}));
