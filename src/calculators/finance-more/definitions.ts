import { defineAll } from "../define";
import {
  EPF_RATE,
  EPF_RATE_FY,
  PPF_RATE,
  PPF_RATE_PERIOD,
  TDS_FY,
  lastReviewed,
} from "./rules";

const reviewed = `Rules last reviewed on ${lastReviewed}.`;

export const financeMoreCalculators = defineAll("finance", [
  {
    slug: "loan-eligibility-calculator",
    title: "Loan Eligibility Calculator",
    description:
      "Estimate the largest loan and EMI you can get from your income, existing EMIs and the lender's FOIR limit.",
    keywords: [
      "loan eligibility",
      "how much loan can i get",
      "home loan eligibility",
      "foir calculator",
      "maximum loan amount",
      "emi to income ratio",
    ],
    seoTitle: "Loan Eligibility Calculator - Maximum Loan & EMI (FOIR)",
    meta: "Find out how much you can borrow. Enter your net monthly income, existing EMIs, FOIR, interest rate and tenure to get the maximum EMI and loan amount.",
    intro:
      "Banks cap the share of your income that can go to EMIs, called FOIR (fixed obligation to income ratio). This calculator subtracts your current EMIs from that limit and converts the EMI you have left into the largest loan it can repay at your rate and tenure.",
    formulas: [
      ["Maximum EMI", "Net monthly income × FOIR − existing EMIs"],
      [
        "Maximum loan",
        "EMI × (1 − (1 + r)^−n) ÷ r",
        "r is the monthly interest rate (annual rate ÷ 12 ÷ 100) and n the tenure in months.",
      ],
    ],
    example: {
      title:
        "Example: ₹1,00,000 income, ₹10,000 existing EMIs, 50% FOIR, 8.5% for 20 years",
      steps: [
        "EMIs allowed = ₹1,00,000 × 50% = ₹50,000",
        "Maximum new EMI = ₹50,000 − ₹10,000 = ₹40,000",
        "Maximum loan = ₹40,000 × (1 − 1.0070833^−240) ÷ 0.0070833 ≈ ₹46.1 lakh",
      ],
    },
    faq: [
      [
        "What FOIR do banks use?",
        "Most lenders allow 40% to 60% of net monthly income for all EMIs together. Higher incomes often get a higher limit. Ask your lender for the figure they apply to you and enter it here.",
      ],
      [
        "Why might I get less than this estimate?",
        "Lenders also check your credit score, age at the end of the tenure, job stability, and for home and car loans the loan-to-value limit on the property or vehicle price. Any of these can reduce the amount.",
      ],
      [
        "How can I increase my loan eligibility?",
        "Close small loans or credit card dues first, choose a longer tenure, add a co-applicant's income, or make a larger down payment so you need a smaller loan.",
      ],
      [
        "Should I borrow the maximum?",
        "Not necessarily. A smaller EMI leaves room for savings and emergencies. Use the EMI calculator to compare a few loan amounts before you apply.",
      ],
    ],
    related: [
      "emi-calculator",
      "home-loan-calculator",
      "personal-loan-calculator",
      "loan-calculator",
      "in-hand-salary-calculator",
    ],
  },
  {
    slug: "ppf-calculator",
    title: "PPF Calculator",
    description:
      "Maturity value of Public Provident Fund deposits over 15 years, with optional 5-year extensions.",
    keywords: [
      "ppf calculator",
      "public provident fund",
      "ppf maturity",
      "ppf interest rate",
      "ppf returns",
      "ppf extension",
    ],
    seoTitle: "PPF Calculator - Maturity Value with Yearly Table",
    meta: `PPF maturity for yearly deposits of ₹500 to ₹1.5 lakh over 15 years or with 5-year extensions, at ${PPF_RATE}% (editable), with a yearly table.`,
    intro:
      "The Public Provident Fund is a government savings scheme with a 15-year lock-in and tax-free interest. Enter your yearly deposit and see the maturity value, the interest earned and a year-by-year balance, including 5-year extensions with or without fresh deposits.",
    formulas: [
      [
        "Yearly balance",
        "Balanceₜ = (Balanceₜ₋₁ + deposit) × (1 + rate)",
        "Assumes the deposit is made before 5 April each year so it earns interest for the full year.",
      ],
      ["Maturity (equal deposits)", "M = P × ((1 + i)ⁿ − 1) ÷ i × (1 + i)"],
    ],
    example: {
      title: "Example: ₹1,50,000 a year for 15 years at 7.1%",
      steps: [
        "M = 1,50,000 × ((1.071¹⁵ − 1) ÷ 0.071) × 1.071",
        "M ≈ ₹40,68,209",
        "Deposits ₹22,50,000, interest ≈ ₹18,18,209",
      ],
    },
    faq: [
      [
        "What is the current PPF interest rate?",
        `${PPF_RATE}% a year, compounded annually, for ${PPF_RATE_PERIOD}. The Ministry of Finance reviews small savings rates every quarter, so check the latest notification and change the rate field if it has moved. ${reviewed}`,
      ],
      [
        "How much can I deposit in PPF?",
        "At least ₹500 and at most ₹1,50,000 in a financial year, in one or more instalments. The limit is per individual across all PPF accounts in your name and those you open for a minor.",
      ],
      [
        "What happens after 15 years?",
        "You can close the account and withdraw everything, or extend it in blocks of 5 years, with or without further deposits. The balance keeps earning interest during an extension.",
      ],
      [
        "Is PPF tax-free?",
        "Yes. PPF has EEE status: deposits qualify for the section 80C deduction under the old regime (up to ₹1.5 lakh), and interest and maturity are tax-free.",
      ],
      [
        "Why does the date of deposit matter?",
        "Interest for a month is paid on the lowest balance between the 5th and the end of that month. A deposit made by 5 April earns interest for all 12 months of the year.",
      ],
    ],
    related: [
      "epf-calculator",
      "sip-calculator",
      "fd-calculator",
      "compound-interest-calculator",
      "rd-calculator",
    ],
  },
  {
    slug: "discount-calculator",
    title: "Discount Calculator",
    description:
      "Price after a discount, the effective rate of successive discounts, and the discount % between two prices.",
    keywords: [
      "discount calculator",
      "sale price",
      "percent off",
      "successive discount",
      "price after discount",
      "discount percentage",
    ],
    seoTitle: "Discount Calculator - Sale Price & Successive Discounts",
    meta: "Work out the price after a discount, how much you save, the real effect of stacked offers like 40% + 10% off, and the discount % between two prices.",
    intro:
      "Enter a price and a discount to see what you pay and what you save. Stacked offers such as “50% + extra 20% off” are applied one after the other, so the calculator also shows the single discount they add up to.",
    formulas: [
      ["Price after discount", "Final = Price × (1 − d ÷ 100)"],
      [
        "Successive discounts",
        "Effective % = (1 − (1 − d₁)(1 − d₂)…) × 100",
        "Each discount applies to the already reduced price.",
      ],
      ["Discount %", "(Original − Sale) ÷ Original × 100"],
    ],
    example: {
      title: "Example: ₹1,000 with 10% and then 20% off",
      steps: [
        "After 10% off: ₹1,000 − ₹100 = ₹900",
        "After 20% off: ₹900 − ₹180 = ₹720",
        "Effective discount = 28%, not 30%",
      ],
    },
    faq: [
      [
        "Is 20% + 10% off the same as 30% off?",
        "No. The second discount applies to the reduced price, so 20% + 10% equals 28% off. Successive discounts always add up to less than their simple sum.",
      ],
      [
        "Is GST charged before or after the discount?",
        "Under GST, a discount shown on the invoice at the time of sale reduces the taxable value, so GST is charged on the discounted price.",
      ],
      [
        "How do I find the original price from the sale price?",
        "Divide the sale price by (1 − discount ÷ 100). For example, ₹750 after 25% off was ₹750 ÷ 0.75 = ₹1,000.",
      ],
    ],
    related: [
      "percentage-calculator",
      "gst-calculator",
      "profit-and-loss-calculator",
      "markup-calculator",
    ],
  },
  {
    slug: "profit-and-loss-calculator",
    title: "Profit and Loss Calculator",
    description:
      "Profit or loss amount and percentage, and the selling or cost price from a profit %.",
    keywords: [
      "profit and loss",
      "profit percentage",
      "loss percentage",
      "selling price",
      "cost price",
      "profit calculator",
    ],
    seoTitle: "Profit and Loss Calculator - Profit %, Loss %, CP & SP",
    meta: "Find profit or loss and its percentage from cost and selling price, or the selling price or cost price for a given profit or loss %. Shows the working.",
    intro:
      "Enter the cost price and selling price to see whether you made a profit or a loss, and by what percentage of cost. You can also work backwards to the selling price for a target profit, or to the cost price from a known selling price.",
    formulas: [
      ["Profit or loss", "SP − CP (negative means a loss)"],
      ["Profit %", "(SP − CP) ÷ CP × 100"],
      ["Selling price", "SP = CP × (1 + profit% ÷ 100)"],
      ["Cost price", "CP = SP ÷ (1 + profit% ÷ 100)"],
    ],
    example: {
      title: "Example: bought for ₹800, sold for ₹1,000",
      steps: [
        "Profit = ₹1,000 − ₹800 = ₹200",
        "Profit % = 200 ÷ 800 × 100 = 25%",
        "Margin on selling price = 200 ÷ 1,000 = 20%",
      ],
    },
    faq: [
      [
        "Is profit % calculated on cost or on selling price?",
        "In school maths and most trade, profit % is on cost price. A percentage on selling price is called margin. The calculator shows both.",
      ],
      [
        "How do I enter a loss?",
        "Use a negative percentage. For example, a 10% loss on ₹500 is −10%, giving a selling price of ₹450.",
      ],
      [
        "What costs should I include in cost price?",
        "Include everything spent to get the item ready for sale, such as freight, repairs or packing. These are often called overheads.",
      ],
    ],
    related: [
      "profit-margin-calculator",
      "markup-calculator",
      "discount-calculator",
      "break-even-calculator",
      "percentage-calculator",
    ],
  },
  {
    slug: "epf-calculator",
    title: "EPF Calculator",
    description:
      "Project your Employees' Provident Fund corpus at retirement from salary, contributions, salary growth and the EPF rate.",
    keywords: [
      "epf calculator",
      "pf calculator",
      "provident fund",
      "epf interest rate",
      "pf maturity",
      "eps contribution",
      "retirement corpus",
    ],
    seoTitle: "EPF Calculator - PF Corpus at Retirement with EPS Split",
    meta: `Estimate your EPF balance at retirement with the 12% employee share, the employer's EPF and EPS split, salary growth and the ${EPF_RATE}% rate for ${EPF_RATE_FY}.`,
    intro:
      "You and your employer each contribute 12% of basic pay plus DA. Your 12% goes fully to EPF, while 8.33% of the employer's share (on pay up to the wage ceiling) goes to the pension scheme (EPS) and the rest to EPF. This calculator projects your EPF balance year by year until retirement.",
    formulas: [
      ["Your contribution", "12% × (basic + DA)"],
      [
        "Employer to EPS",
        "8.33% × min(basic + DA, wage ceiling)",
        "The wage ceiling is ₹25,000 a month from 17 September 2026 (₹15,000 before).",
      ],
      ["Employer to EPF", "12% × wage − EPS share"],
      [
        "Interest",
        "Rate ÷ 12 each month on the running balance, credited yearly",
      ],
    ],
    example: {
      title: "Example: ₹30,000 basic + DA, first month",
      steps: [
        "Your share = 12% × ₹30,000 = ₹3,600",
        "EPS = 8.33% × ₹25,000 = ₹2,082.50",
        "Employer EPF = ₹3,600 − ₹2,082.50 = ₹1,517.50",
        "₹5,117.50 a month goes into EPF",
      ],
    },
    faq: [
      [
        "What is the current EPF interest rate?",
        `${EPF_RATE}% for ${EPF_RATE_FY}, ratified by the government in 2026. EPFO declares a rate for each financial year, so change the rate field to test other values. ${reviewed}`,
      ],
      [
        "What changed with the ₹25,000 wage ceiling?",
        "From 17 September 2026 the EPF wage ceiling rose from ₹15,000 to ₹25,000 a month (notification S.O. 5109(E)). Contributions restricted to the ceiling now go up to ₹3,000 a month each. Check your payslip to see how your employer applies it, and change the ceiling field if needed.",
      ],
      [
        "Is EPF interest taxable?",
        "EPF interest is tax-free except interest on your own contributions above ₹2.5 lakh a year (₹5 lakh if your employer does not contribute). Withdrawals before 5 years of continuous service may also be taxed.",
      ],
      [
        "Does EPS money count in my EPF balance?",
        "No. EPS builds a pension, not a lump sum. The calculator shows EPS contributions separately and leaves them out of the corpus.",
      ],
      [
        "What is VPF?",
        "Voluntary Provident Fund lets you put more than 12% of your basic pay into EPF at the same interest rate. Enter a higher “your contribution” percentage to model it.",
      ],
    ],
    related: [
      "ppf-calculator",
      "gratuity-calculator",
      "in-hand-salary-calculator",
      "salary-calculator",
      "compound-interest-calculator",
    ],
  },
  {
    slug: "gratuity-calculator",
    title: "Gratuity Calculator",
    description:
      "Gratuity under the Payment of Gratuity Act (15/26 formula) or for employers not covered (15/30), with the tax-exempt part.",
    keywords: [
      "gratuity calculator",
      "gratuity formula",
      "gratuity eligibility",
      "15/26 gratuity",
      "gratuity tax exemption",
      "gratuity after 5 years",
    ],
    seoTitle: "Gratuity Calculator - 15/26 Formula, Eligibility & Tax",
    meta: "Calculate gratuity from last basic + DA and service years with the 15/26 Act formula or 15/30, plus eligibility and the ₹20 lakh tax exemption.",
    intro:
      "Gratuity is a lump sum your employer pays when you leave after at least five years of continuous service. Enter your last drawn basic pay plus DA and your service period to see the gratuity, how the years are rounded, and how much is tax-free.",
    formulas: [
      [
        "Covered by the Act",
        "Gratuity = last basic + DA × 15 ÷ 26 × years",
        "A part-year of more than six months counts as a full year.",
      ],
      [
        "Not covered",
        "Gratuity = average basic + DA (last 10 months) × 15 ÷ 30 × completed years",
      ],
      [
        "Tax-exempt part",
        "Lower of the gratuity and ₹20 lakh (non-government employees)",
      ],
    ],
    example: {
      title: "Example: ₹50,000 basic + DA, 10 years 7 months, covered employer",
      steps: [
        "7 months is more than six, so service counts as 11 years",
        "Gratuity = ₹50,000 × 15 ÷ 26 × 11 = ₹3,17,308",
        "Fully exempt, as it is below ₹20 lakh",
      ],
    },
    faq: [
      [
        "Who is eligible for gratuity?",
        "Employees with at least five years of continuous service with the same employer, on resignation, retirement or termination. The five-year minimum does not apply on death or disablement. Under the Code on Social Security, fixed-term employees qualify after one year.",
      ],
      [
        "Why 15/26?",
        "Gratuity is 15 days' wages for each year of service, and a month is taken as 26 working days. Employers not covered by the Act use 30 days instead.",
      ],
      [
        "How much gratuity is tax-free?",
        `Government employees are fully exempt. For others, the exemption is the lowest of the actual gratuity, ₹20 lakh (a lifetime limit across employers) and the formula amount. Change the limit field if a new ceiling is notified. ${reviewed}`,
      ],
      [
        "Which employers are covered by the Act?",
        "Factories, mines, plantations, ports, railways, and shops or establishments that employ 10 or more people on any day in the preceding 12 months. Once covered, an employer stays covered even if headcount falls.",
      ],
    ],
    related: [
      "epf-calculator",
      "leave-encashment-calculator",
      "income-tax-calculator",
      "salary-calculator",
    ],
  },
  {
    slug: "professional-tax-calculator",
    title: "Professional Tax Calculator",
    description:
      "Monthly and annual professional tax on salary for Maharashtra, Karnataka, West Bengal, Tamil Nadu, Gujarat, Andhra Pradesh, Telangana and Madhya Pradesh.",
    keywords: [
      "professional tax",
      "professional tax slab",
      "pt deduction",
      "profession tax maharashtra",
      "professional tax karnataka",
      "state professional tax",
    ],
    seoTitle: "Professional Tax Calculator - State-wise Slabs 2026-27",
    meta: "Find the professional tax deducted from your salary in major Indian states, per month and per year, with February top-ups and the ₹2,500 annual cap.",
    intro:
      "Professional tax is a state tax on employment that your employer deducts from salary. Choose your state and enter your gross monthly salary to see the monthly deduction, the February amount where a state charges more, and the yearly total.",
    formulas: [
      ["Monthly states", "Tax = slab amount for your gross monthly salary"],
      [
        "Half-yearly (Tamil Nadu)",
        "Tax = slab amount for salary × 6, charged twice a year",
      ],
      [
        "Annual cap",
        "Total for the year ≤ ₹2,500",
        "Article 276(2) of the Constitution limits professional tax to ₹2,500 a year.",
      ],
    ],
    example: {
      title: "Example: ₹40,000 a month in Maharashtra",
      steps: [
        "Salary above ₹10,000: ₹200 a month",
        "February: ₹300",
        "Year: ₹200 × 11 + ₹300 = ₹2,500",
      ],
    },
    faq: [
      [
        "Which states do not levy professional tax?",
        "Several states and union territories, including Delhi, Haryana, Uttar Pradesh, Rajasthan and Punjab, do not levy professional tax on salaried employees. Odisha has reportedly abolished it from 1 April 2026.",
      ],
      [
        "How current are these slabs?",
        `They were last reviewed on ${lastReviewed}. Karnataka's ₹300 February charge applies from 1 April 2025, and Tamil Nadu figures are the Greater Chennai Corporation rates revised in FY 2024-25. States revise slabs from time to time, so check your state's commercial tax website or your payslip.`,
      ],
      [
        "Can I claim professional tax in my income tax return?",
        "Yes. Professional tax paid is deducted from salary income under section 16 of the old Act, and it is allowed under both the old and new tax regimes.",
      ],
      [
        "Why is February different?",
        "Maharashtra and Karnataka charge ₹300 in February instead of ₹200, so the yearly total reaches the ₹2,500 maximum.",
      ],
    ],
    related: [
      "in-hand-salary-calculator",
      "salary-calculator",
      "income-tax-calculator",
      "payroll-calculator",
    ],
  },
  {
    slug: "tds-calculator",
    title: "TDS Calculator",
    description: `TDS on interest, contractor payments, commission, rent, professional fees, purchase of goods and e-commerce for ${TDS_FY}.`,
    keywords: [
      "tds calculator",
      "tds rates",
      "tds on rent",
      "tds on professional fees",
      "194j",
      "194c",
      "section 393",
      "tds without pan",
    ],
    seoTitle: "TDS Calculator FY 2026-27 - Rates, Thresholds & No-PAN",
    meta: "Calculate TDS for FY 2026-27 on interest, contractors, commission, rent, professional fees, goods and e-commerce, with thresholds and no-PAN rates.",
    intro:
      "Choose the payment type, enter the amount and whether the payee has given a PAN. The calculator checks the threshold, applies the rate for FY 2026-27 and shows the TDS and the net amount to pay. Old 1961 section numbers are shown alongside the new Income-tax Act, 2025 references.",
    formulas: [
      ["TDS", "Amount × TDS rate (once the threshold is crossed)"],
      [
        "Without PAN",
        "Rate = higher of the normal rate and 20%",
        "5% instead of 20% for purchase of goods and e-commerce payments.",
      ],
      [
        "Purchase of goods",
        "TDS = 0.1% × purchases above ₹50 lakh in the year",
      ],
    ],
    example: {
      title: "Example: ₹60,000 professional fees, payee has a PAN",
      steps: [
        "Threshold for professional fees: ₹50,000 in the FY, crossed",
        "TDS = ₹60,000 × 10% = ₹6,000",
        "Net payment = ₹54,000",
      ],
    },
    faq: [
      [
        "Have TDS section numbers changed?",
        "Yes. From 1 April 2026 the Income-tax Act, 2025 replaced the 1961 Act. Most non-salary TDS now sits in one table-based section 393, salary TDS in section 392, and the no-PAN rule (old 206AA) in section 397(2). Rates and thresholds were largely carried over. People still use the old numbers such as 194J, so the calculator shows both.",
      ],
      [
        "How do I calculate TDS on salary?",
        "Salary TDS is based on your estimated income tax for the whole year, not a flat rate. Use the income tax calculator and divide the tax by the remaining months.",
      ],
      [
        "What if the payee has no PAN?",
        "TDS is deducted at the higher of the normal rate and 20% (5% for purchase of goods and e-commerce payments). Ask the payee for a PAN before paying.",
      ],
      [
        "How current are these rates?",
        `They reflect ${TDS_FY} as published in tax department material and professional commentary, last reviewed on ${lastReviewed}. Check the official TDS rate chart on incometaxindia.gov.in before filing, and use the rate override for a lower-deduction certificate.`,
      ],
    ],
    related: [
      "income-tax-calculator",
      "gst-calculator",
      "fd-calculator",
      "in-hand-salary-calculator",
      "old-vs-new-tax-regime-calculator",
    ],
  },
  {
    slug: "leave-encashment-calculator",
    title: "Leave Encashment Calculator",
    description:
      "Leave encashment amount from basic + DA and leave days, with the tax-exempt part for non-government employees.",
    keywords: [
      "leave encashment",
      "leave encashment calculator",
      "earned leave encashment",
      "leave encashment tax exemption",
      "el encashment",
    ],
    seoTitle: "Leave Encashment Calculator - Amount & ₹25 Lakh Exemption",
    meta: "Calculate leave encashment from basic + DA and unused leave days, and the tax-free part on retirement or resignation under the ₹25 lakh limit.",
    intro:
      "When you leave a job or retire, many employers pay you for unused earned leave. Enter your monthly basic plus DA and the leave days to encash to see the amount, and how much of it is tax-free.",
    formulas: [
      [
        "Encashment",
        "Basic + DA ÷ 30 (or 26) × leave days",
        "Your employer's leave policy decides whether 30 or 26 days are used.",
      ],
      [
        "Tax-exempt (non-government)",
        "Lowest of: actual amount, ₹25 lakh, 10 months' average salary, and the cash value of leave credit (at most 30 days per year of service)",
      ],
    ],
    example: {
      title: "Example: ₹60,000 basic + DA, 100 days, 10 years of service",
      steps: [
        "Encashment = ₹60,000 ÷ 30 × 100 = ₹2,00,000",
        "Exempt = lowest of ₹2,00,000, ₹25 lakh, ₹6,00,000 and ₹2,00,000 = ₹2,00,000",
      ],
    },
    faq: [
      [
        "Is leave encashment taxable?",
        "Leave encashed while still in service is fully taxable as salary. On retirement or resignation, central and state government employees are fully exempt, and other employees are exempt up to the limits shown.",
      ],
      [
        "What is the ₹25 lakh limit?",
        `The exemption limit for non-government employees was raised from ₹3 lakh to ₹25 lakh from 1 April 2023. It is a lifetime limit across all employers. ${reviewed}`,
      ],
      [
        "What salary is used?",
        "Usually basic pay plus dearness allowance (where DA counts for retirement benefits), plus commission based on a fixed percentage of turnover. Check your employer's leave policy.",
      ],
    ],
    related: [
      "gratuity-calculator",
      "salary-calculator",
      "income-tax-calculator",
      "epf-calculator",
    ],
  },
  {
    slug: "inflation-calculator",
    title: "Inflation Calculator",
    description:
      "Future cost of today's expenses, and what a future amount is worth in today's money, at any inflation rate.",
    keywords: [
      "inflation calculator",
      "future value of money",
      "purchasing power",
      "cost of living",
      "inflation adjusted",
      "cpi inflation",
    ],
    seoTitle: "Inflation Calculator - Future Cost & Value of Money",
    meta: "See how inflation raises prices and erodes money. Find the future cost of today's expenses or today's value of a future amount at an inflation rate you choose.",
    intro:
      "Inflation means the same money buys less over time. Use this calculator to estimate what something will cost in a few years, or what a future sum (like a maturity amount) is worth in today's rupees. India measures retail inflation with the Consumer Price Index (CPI).",
    formulas: [
      ["Future cost", "FV = today's cost × (1 + i)ⁿ"],
      ["Value in today's money", "PV = future amount ÷ (1 + i)ⁿ"],
    ],
    example: {
      title: "Example: ₹1,00,000 of expenses, 6% inflation, 10 years",
      steps: [
        "FV = ₹1,00,000 × 1.06¹⁰",
        "FV ≈ ₹1,79,085",
        "₹1,00,000 received in 10 years is worth about ₹55,839 today",
      ],
    },
    faq: [
      [
        "What inflation rate should I use?",
        "The RBI's target for CPI inflation is 4%, within a band of 2% to 6%. For long-term goals people often use 5–7%, and more for education and healthcare, whose costs usually rise faster. Use the official CPI figures from MOSPI for recent years.",
      ],
      [
        "Does this calculator use historical CPI data?",
        "No. It uses one constant rate that you choose. Actual inflation changes year to year, so treat the result as an estimate.",
      ],
      [
        "How does inflation affect my investments?",
        "Your real return is roughly the investment return minus inflation. A 7% FD with 6% inflation grows your purchasing power by only about 1% a year, before tax.",
      ],
    ],
    related: [
      "compound-interest-calculator",
      "cagr-calculator",
      "sip-calculator",
      "lumpsum-calculator",
      "roi-calculator",
    ],
  },
  {
    slug: "cagr-calculator",
    title: "CAGR Calculator",
    description:
      "Compound annual growth rate between two values, or the future value from a CAGR.",
    keywords: [
      "cagr calculator",
      "compound annual growth rate",
      "annual growth rate",
      "investment growth",
      "cagr formula",
    ],
    seoTitle: "CAGR Calculator - Compound Annual Growth Rate & Reverse",
    meta: "Calculate CAGR from a starting value, ending value and years, or project a future value from a growth rate. Useful for investments, revenue and prices.",
    intro:
      "CAGR is the steady yearly growth rate that takes a starting value to an ending value over a period. It smooths out ups and downs, which makes it handy for comparing investments, revenue or prices over different periods.",
    formulas: [
      ["CAGR", "(End ÷ Start)^(1 ÷ years) − 1"],
      ["Future value", "Start × (1 + CAGR)^years"],
    ],
    example: {
      title: "Example: ₹1,00,000 grows to ₹2,00,000 in 5 years",
      steps: [
        "CAGR = (2,00,000 ÷ 1,00,000)^(1/5) − 1",
        "CAGR = 2^0.2 − 1 ≈ 14.87%",
      ],
    },
    faq: [
      [
        "How is CAGR different from average annual return?",
        "The simple average of yearly returns ignores compounding and can mislead. CAGR is the single rate that gives the same final value, so it is the better comparison.",
      ],
      [
        "Can I use CAGR for SIPs?",
        "Not directly. SIPs have many cash flows on different dates, so their return is measured with XIRR. CAGR suits a single lump-sum investment.",
      ],
      [
        "Can CAGR be negative?",
        "Yes. If the ending value is lower than the starting value, CAGR is negative.",
      ],
    ],
    related: [
      "roi-calculator",
      "lumpsum-calculator",
      "compound-interest-calculator",
      "inflation-calculator",
      "sip-calculator",
    ],
  },
  {
    slug: "roi-calculator",
    title: "ROI Calculator",
    description:
      "Return on investment as a simple percentage and annualised over the holding period.",
    keywords: [
      "roi calculator",
      "return on investment",
      "annualised return",
      "investment return",
      "roi formula",
    ],
    seoTitle: "ROI Calculator - Return on Investment & Annualised ROI",
    meta: "Calculate return on investment from the amount invested and the final value, plus annualised ROI over the holding period so you can compare investments.",
    intro:
      "ROI tells you how much an investment gained or lost relative to what you put in. Add the holding period to get the annualised ROI, which makes investments held for different lengths of time comparable.",
    formulas: [
      ["ROI", "(Final value − invested) ÷ invested × 100"],
      ["Annualised ROI", "(Final ÷ invested)^(1 ÷ years) − 1"],
    ],
    example: {
      title: "Example: ₹1,00,000 becomes ₹1,50,000 in 3 years",
      steps: [
        "ROI = 50,000 ÷ 1,00,000 = 50%",
        "Annualised = 1.5^(1/3) − 1 ≈ 14.47% a year",
      ],
    },
    faq: [
      [
        "What should I include in the final value?",
        "Everything you got back: sale proceeds plus dividends, interest or rent received, minus costs such as brokerage, fees and taxes. Leaving out costs overstates ROI.",
      ],
      [
        "Why annualise ROI?",
        "A 50% return over 3 years and a 30% return over 1 year are hard to compare directly. Annualising converts both to a yearly rate.",
      ],
      [
        "Is ROI the same as CAGR?",
        "Annualised ROI on a single investment is the same as CAGR. Simple ROI is the total return without regard to time.",
      ],
    ],
    related: [
      "cagr-calculator",
      "lumpsum-calculator",
      "profit-margin-calculator",
      "profit-and-loss-calculator",
      "inflation-calculator",
    ],
  },
]);
