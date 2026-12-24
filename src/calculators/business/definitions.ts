import { defineAll } from "../define";

export const businessCalculators = defineAll("business", [
  {
    slug: "revenue-calculator",
    title: "Revenue Calculator",
    description:
      "Total revenue from price and units sold, net of returns, or across several products.",
    keywords: [
      "revenue calculator",
      "sales revenue",
      "total revenue",
      "gross revenue",
      "net revenue",
      "price times quantity",
    ],
    seoTitle: "Revenue Calculator - Gross & Net Sales Revenue",
    meta: "Calculate total revenue from price and quantity, net revenue after returns and discounts, or revenue across several products with each one's share.",
    intro:
      "Revenue is the money a business brings in from sales before any costs are taken off. Enter a price and the number of units sold, or list several products, to see gross revenue, net revenue after returns, and which products bring in the most.",
    formulas: [
      ["Gross revenue", "Price per unit × units sold"],
      ["Net revenue", "Gross revenue − returns, allowances and discounts"],
      ["Several products", "Σ (price × quantity) for each product"],
    ],
    example: {
      title: "Example: 400 units at ₹250 with 5% returns",
      steps: [
        "Gross revenue = ₹250 × 400 = ₹1,00,000",
        "Returns = 5% × ₹1,00,000 = ₹5,000",
        "Net revenue = ₹95,000",
      ],
    },
    faq: [
      [
        "What is the difference between revenue and profit?",
        "Revenue is total sales. Profit is what is left after subtracting costs such as materials, salaries, rent, interest and tax. A business can have high revenue and still make a loss.",
      ],
      [
        "Should GST be included in revenue?",
        "No. GST collected from customers is owed to the government, so revenue is normally reported excluding GST.",
      ],
      [
        "What is turnover?",
        "In India, turnover usually means the same as revenue from operations: total sales in a period, net of returns and excluding GST.",
      ],
    ],
    related: [
      "profit-margin-calculator",
      "break-even-calculator",
      "markup-calculator",
      "gst-calculator",
    ],
  },
  {
    slug: "profit-margin-calculator",
    title: "Profit Margin Calculator",
    description:
      "Gross, operating and net profit margin from revenue and costs, and the price for a target margin.",
    keywords: [
      "profit margin",
      "gross margin",
      "net profit margin",
      "operating margin",
      "margin vs markup",
      "margin calculator",
    ],
    seoTitle: "Profit Margin Calculator - Gross, Operating & Net Margin",
    meta: "Calculate gross, operating and net profit margins from revenue and costs, find the price for a target margin, and see how margin differs from markup.",
    intro:
      "Profit margin shows how much of each rupee of sales you keep as profit. Gross margin covers only direct costs, operating margin also takes off running expenses, and net margin is what is left after interest and tax.",
    formulas: [
      ["Gross margin", "(Revenue − COGS) ÷ revenue × 100"],
      [
        "Operating margin",
        "(Gross profit − operating expenses) ÷ revenue × 100",
      ],
      ["Net margin", "Net profit ÷ revenue × 100"],
      ["Price for a target margin", "Price = cost ÷ (1 − margin)"],
    ],
    example: {
      title:
        "Example: revenue ₹10 lakh, COGS ₹6 lakh, expenses ₹2.5 lakh, interest and tax ₹50,000",
      steps: [
        "Gross margin = 4,00,000 ÷ 10,00,000 = 40%",
        "Operating margin = 1,50,000 ÷ 10,00,000 = 15%",
        "Net margin = 1,00,000 ÷ 10,00,000 = 10%",
      ],
    },
    faq: [
      [
        "What is the difference between margin and markup?",
        "Margin is profit as a share of the selling price; markup is profit as a share of cost. Buying at ₹800 and selling at ₹1,000 is a 20% margin but a 25% markup. Margin is always smaller than markup for the same sale.",
      ],
      [
        "What is a good profit margin?",
        "It depends heavily on the industry. Grocery retail runs on thin margins, while software and services usually have much higher ones. Compare against businesses in your own sector.",
      ],
      [
        "Can a margin be negative?",
        "Yes. A negative margin means costs are higher than revenue at that level, so the business is making a loss.",
      ],
    ],
    related: [
      "markup-calculator",
      "profit-and-loss-calculator",
      "break-even-calculator",
      "revenue-calculator",
      "roi-calculator",
    ],
  },
  {
    slug: "markup-calculator",
    title: "Markup Calculator",
    description:
      "Selling price from cost and markup, markup from two prices, or cost from price and markup.",
    keywords: [
      "markup calculator",
      "markup percentage",
      "selling price from cost",
      "markup to margin",
      "cost plus pricing",
    ],
    seoTitle: "Markup Calculator - Selling Price, Markup % & Margin",
    meta: "Find the selling price from cost and markup, the markup and margin from cost and selling price, or the cost from a price and markup.",
    intro:
      "Markup is the percentage you add to cost to set a selling price. Use this calculator for cost-plus pricing, to check the markup on an existing product, or to work back to the cost from a retail price.",
    formulas: [
      ["Selling price", "Cost × (1 + markup ÷ 100)"],
      ["Markup", "(Price − cost) ÷ cost × 100"],
      ["Markup to margin", "Margin = markup ÷ (100 + markup) × 100"],
    ],
    example: {
      title: "Example: cost ₹800, 25% markup",
      steps: [
        "Price = ₹800 × 1.25 = ₹1,000",
        "Profit = ₹200",
        "Margin = 200 ÷ 1,000 = 20%",
      ],
    },
    faq: [
      [
        "Is a 50% markup the same as a 50% margin?",
        "No. A 50% markup on ₹100 gives ₹150, a margin of 33.3%. To get a 50% margin you need a 100% markup, selling at ₹200.",
      ],
      [
        "Should I add GST before or after markup?",
        "Apply markup to the cost excluding input GST that you can claim back, then add output GST on the selling price.",
      ],
      [
        "What markup do retailers use?",
        "It varies widely by product and channel. Work out your markup from your costs, overheads and target margin rather than a rule of thumb.",
      ],
    ],
    related: [
      "profit-margin-calculator",
      "profit-and-loss-calculator",
      "discount-calculator",
      "break-even-calculator",
    ],
  },
  {
    slug: "break-even-calculator",
    title: "Break-Even Calculator",
    description:
      "Units and revenue needed to cover fixed costs, and to reach a target profit.",
    keywords: [
      "break even calculator",
      "break-even point",
      "break even units",
      "contribution margin",
      "break even analysis",
    ],
    seoTitle: "Break-Even Calculator - Units, Revenue & Target Profit",
    meta: "Find your break-even point in units and revenue from fixed costs, price and variable cost per unit, plus the sales needed to reach a target profit.",
    intro:
      "The break-even point is where sales exactly cover costs, so there is neither profit nor loss. Each unit sold contributes its price minus its variable cost towards fixed costs; once those are covered, the contribution becomes profit.",
    formulas: [
      ["Contribution per unit", "Price − variable cost per unit"],
      ["Break-even units", "Fixed costs ÷ contribution per unit"],
      ["Break-even revenue", "Fixed costs ÷ contribution margin ratio"],
      [
        "Units for a target profit",
        "(Fixed costs + target profit) ÷ contribution per unit",
      ],
    ],
    example: {
      title: "Example: fixed costs ₹50,000, price ₹500, variable cost ₹300",
      steps: [
        "Contribution = ₹500 − ₹300 = ₹200 per unit",
        "Break-even = ₹50,000 ÷ ₹200 = 250 units",
        "Break-even revenue = 250 × ₹500 = ₹1,25,000",
        "For ₹20,000 profit: (50,000 + 20,000) ÷ 200 = 350 units",
      ],
    },
    faq: [
      [
        "What counts as a fixed cost?",
        "Costs that stay the same whatever you sell in the period, such as rent, permanent salaries, insurance, software subscriptions and loan EMIs.",
      ],
      [
        "What counts as a variable cost?",
        "Costs that rise with each unit sold: raw materials, packaging, shipping, sales commission and payment gateway fees.",
      ],
      [
        "Why is the unit count rounded up?",
        "You cannot sell part of a unit, and selling one unit fewer than the exact figure would leave a small loss.",
      ],
    ],
    related: [
      "profit-margin-calculator",
      "markup-calculator",
      "revenue-calculator",
      "profit-and-loss-calculator",
    ],
  },
  {
    slug: "commission-calculator",
    title: "Commission Calculator",
    description:
      "Sales commission at a flat rate or on tiered slabs, with base pay.",
    keywords: [
      "commission calculator",
      "sales commission",
      "tiered commission",
      "commission slabs",
      "incentive calculator",
    ],
    seoTitle: "Commission Calculator - Flat and Tiered Sales Commission",
    meta: "Calculate sales commission at a flat rate plus base pay, or on tiered slabs where each band of sales earns its own rate or the whole amount earns the top rate.",
    intro:
      "Work out what a salesperson earns from commission. Use a single rate, or set up slabs: either each band of sales earns its own rate (marginal), or all sales earn the rate of the highest slab reached.",
    formulas: [
      ["Flat", "Commission = sales × rate"],
      ["Tiered (marginal)", "Σ (sales within each slab × slab rate)"],
      ["Tiered (whole amount)", "Sales × rate of the slab the total falls in"],
    ],
    example: {
      title:
        "Example: ₹6,00,000 sales on slabs 2% to ₹1 lakh, 5% to ₹5 lakh, 8% above",
      steps: [
        "₹1,00,000 × 2% = ₹2,000",
        "₹4,00,000 × 5% = ₹20,000",
        "₹1,00,000 × 8% = ₹8,000",
        "Commission = ₹30,000 (effective 5%)",
      ],
    },
    faq: [
      [
        "Which tier method is more common?",
        "Marginal slabs are more common because earnings rise smoothly. Whole-amount plans create a big jump at each threshold, which can encourage timing sales around it.",
      ],
      [
        "Is commission taxable?",
        "Commission paid to an employee is part of salary and taxed with it. Commission paid to an agent who is not an employee is subject to TDS at 2% under the old section 194H.",
      ],
      [
        "How do I enter the slabs?",
        "One slab per line as “upper limit, rate”, in increasing order, ending with “above, rate”. For example: 100000, 2 then 500000, 5 then above, 8.",
      ],
    ],
    related: [
      "percentage-commission-calculator",
      "payroll-calculator",
      "tds-calculator",
      "hourly-wage-calculator",
    ],
  },
  {
    slug: "percentage-commission-calculator",
    title: "Percentage Commission Calculator",
    description:
      "Commission amount from a percentage, the percentage from an amount, or the sales needed for a target.",
    keywords: [
      "percentage commission",
      "commission percentage",
      "broker commission",
      "real estate commission",
      "commission rate",
    ],
    seoTitle: "Percentage Commission Calculator - Amount, Rate & Target",
    meta: "Find the commission on a sale at a given percentage, the commission percentage from an amount paid, or the sales needed to earn a target commission.",
    intro:
      "A quick tool for brokers, agents and salespeople paid a percentage of a sale. Enter any two of sale value, commission rate and commission amount to find the third.",
    formulas: [
      ["Commission", "Sale value × rate ÷ 100"],
      ["Rate", "Commission ÷ sale value × 100"],
      ["Sales needed", "Target commission ÷ rate × 100"],
    ],
    example: {
      title: "Example: 2% brokerage on a ₹50 lakh property",
      steps: ["Commission = ₹50,00,000 × 2% = ₹1,00,000"],
    },
    faq: [
      [
        "Is GST charged on commission?",
        "A broker or agent registered under GST charges GST (usually 18% for services) on the commission. Add it with the GST calculator.",
      ],
      [
        "How much sales do I need for ₹50,000 commission at 4%?",
        "₹50,000 ÷ 4% = ₹12,50,000 of sales.",
      ],
      [
        "Is TDS deducted on commission?",
        "Businesses paying commission or brokerage deduct TDS at 2% once payments to a person exceed ₹20,000 in the financial year.",
      ],
    ],
    related: [
      "commission-calculator",
      "percentage-calculator",
      "gst-calculator",
      "tds-calculator",
    ],
  },
  {
    slug: "vat-calculator",
    title: "VAT Calculator",
    description:
      "Add or remove VAT at any rate, and work out VAT payable from sales and purchases.",
    keywords: [
      "vat calculator",
      "add vat",
      "remove vat",
      "value added tax",
      "vat inclusive",
      "reverse vat",
    ],
    seoTitle: "VAT Calculator - Add or Remove VAT at Any Rate",
    meta: "Add VAT to a net price, remove VAT from a gross price, or find VAT payable (output minus input VAT) at any rate, such as 5%, 15% or 20%.",
    intro:
      "Value added tax is charged at each stage of sale, and businesses pay the difference between VAT collected and VAT paid on purchases. In India, GST replaced VAT on most goods in 2017, so use the GST calculator for Indian invoices; VAT still applies to items outside GST such as petrol, diesel and alcohol, and in many other countries.",
    formulas: [
      ["Add VAT", "Gross = net × (1 + rate)"],
      ["Remove VAT", "Net = gross ÷ (1 + rate)"],
      ["VAT payable", "Output VAT on sales − input VAT on purchases"],
    ],
    example: {
      title: "Example: remove 20% VAT from ₹1,200",
      steps: ["Net = ₹1,200 ÷ 1.20 = ₹1,000", "VAT = ₹1,200 − ₹1,000 = ₹200"],
    },
    faq: [
      [
        "Does India still have VAT?",
        "For most goods and services, no: GST replaced state VAT from 1 July 2017. States still levy VAT on petroleum products like petrol and diesel, and on alcohol for human consumption.",
      ],
      [
        "Why can't I just subtract 20% to remove VAT?",
        "Because VAT is a percentage of the net price, not the gross. 20% of ₹1,200 is ₹240, but the VAT included is only ₹200. Divide by 1.20 instead.",
      ],
      [
        "What VAT rate should I use?",
        "It depends on the country and product. Common standard rates are 5% in the UAE, 15% in Saudi Arabia and 20% in the UK. Check the current rate with the tax authority concerned.",
      ],
    ],
    related: [
      "gst-calculator",
      "sales-tax-calculator",
      "invoice-calculator",
      "percentage-calculator",
    ],
  },
  {
    slug: "sales-tax-calculator",
    title: "Sales Tax Calculator",
    description:
      "Add sales tax to a price, remove it from a total, or find the tax rate from two prices.",
    keywords: [
      "sales tax calculator",
      "add sales tax",
      "remove sales tax",
      "tax inclusive price",
      "sales tax rate",
    ],
    seoTitle: "Sales Tax Calculator - Add, Remove or Find the Tax Rate",
    meta: "Add sales tax to a price, back sales tax out of a tax-inclusive total, or find the tax rate from the price before and after tax. Works for any rate.",
    intro:
      "Sales tax is added to the price at checkout in places such as most US states. Enter a price and rate to see the total, back the tax out of a receipt, or find what rate was charged.",
    formulas: [
      ["Total", "Price × (1 + rate)"],
      ["Price before tax", "Total ÷ (1 + rate)"],
      ["Rate", "(Total − price) ÷ price × 100"],
    ],
    example: {
      title: "Example: ₹1,000 with 8% sales tax",
      steps: ["Tax = ₹1,000 × 8% = ₹80", "Total = ₹1,080"],
    },
    faq: [
      [
        "Is sales tax the same as GST or VAT?",
        "They are all taxes on consumption. Sales tax is usually charged once at the final sale, while GST and VAT are charged at each stage with credit for tax already paid. In India, GST replaced the old central and state sales taxes in 2017.",
      ],
      [
        "Why does my receipt show several tax lines?",
        "Some places add state, county and city taxes together. Add their rates and use the combined rate here.",
      ],
      [
        "How do I find the tax on a tax-inclusive price?",
        "Use “Remove sales tax”: divide the total by (1 + rate ÷ 100) to get the pre-tax price, and subtract to get the tax.",
      ],
    ],
    related: [
      "vat-calculator",
      "gst-calculator",
      "discount-calculator",
      "invoice-calculator",
    ],
  },
  {
    slug: "invoice-calculator",
    title: "Invoice Calculator",
    description:
      "Invoice total from line items, with discount, CGST/SGST or IGST, and shipping.",
    keywords: [
      "invoice calculator",
      "gst invoice",
      "bill calculator",
      "invoice total",
      "quotation calculator",
      "line items",
    ],
    seoTitle: "Invoice Calculator - Line Items, Discount & GST Total",
    meta: "Add invoice line items as description, quantity and rate to get the subtotal, discount, taxable value, CGST and SGST or IGST, and the final invoice total.",
    intro:
      "Paste or type your line items, one per line, and get a ready total for an invoice or quotation. The calculator applies a percentage or flat discount, splits GST into CGST and SGST for supplies within your state or shows IGST for other states, and adds shipping.",
    formulas: [
      ["Line amount", "Quantity × rate"],
      ["Taxable value", "Subtotal − discount"],
      ["GST", "Taxable value × GST rate (CGST = SGST = half for intra-state)"],
      ["Total", "Taxable value + GST + other charges"],
    ],
    example: {
      title:
        "Example: website ₹40,000 + 12 months hosting at ₹500, 10% discount, 18% GST",
      steps: [
        "Subtotal = ₹40,000 + ₹6,000 = ₹46,000",
        "Taxable value = ₹46,000 − ₹4,600 = ₹41,400",
        "GST = 18% × ₹41,400 = ₹7,452 (CGST ₹3,726 + SGST ₹3,726)",
        "Total = ₹48,852",
      ],
    },
    faq: [
      [
        "When do I charge CGST + SGST and when IGST?",
        "If the supplier and the place of supply are in the same state, charge CGST and SGST (half each). If they are in different states, charge IGST at the full rate.",
      ],
      [
        "Is the discount applied before GST?",
        "Yes, a discount shown on the invoice at the time of supply reduces the taxable value, so GST is charged after the discount.",
      ],
      [
        "Does this create a GST-compliant invoice?",
        "It calculates the totals only. A tax invoice must also show details such as GSTIN, invoice number and date, HSN or SAC codes and the place of supply.",
      ],
    ],
    related: [
      "gst-calculator",
      "discount-calculator",
      "vat-calculator",
      "revenue-calculator",
    ],
  },
  {
    slug: "payroll-calculator",
    title: "Payroll Calculator",
    description:
      "Net pay from gross salary after PF, ESI, professional tax, TDS and other deductions.",
    keywords: [
      "payroll calculator",
      "net pay calculator",
      "salary deductions",
      "gross to net",
      "pf esi deduction",
      "payslip calculator",
    ],
    seoTitle: "Payroll Calculator - Gross to Net Pay with PF, ESI & PT",
    meta: "Work out an employee's monthly net pay from basic, HRA and allowances after PF, ESI, professional tax, TDS and other deductions, all editable.",
    intro:
      "Run a quick monthly payroll for one employee. Enter earnings and the deductions that apply; PF is a percentage of basic, ESI applies only up to its wage limit, and you can type in professional tax and TDS. For a full income tax calculation from CTC, use the in-hand salary calculator.",
    formulas: [
      ["Gross pay", "Basic + HRA + allowances + overtime and bonus"],
      [
        "Employee PF",
        "PF rate × basic (optionally capped at the wage ceiling)",
      ],
      ["Employee ESI", "0.75% × gross, if gross ≤ ₹21,000"],
      ["Net pay", "Gross − PF − ESI − PT − TDS − other deductions"],
    ],
    example: {
      title: "Example: basic ₹25,000, HRA ₹10,000, allowances ₹5,000",
      steps: [
        "Gross = ₹40,000",
        "PF = 12% × ₹25,000 = ₹3,000; ESI not applicable",
        "Deductions = ₹3,000 + ₹200 PT = ₹3,200",
        "Net pay = ₹36,800",
      ],
    },
    faq: [
      [
        "What are the employee ESI rate and limit?",
        "Employees contribute 0.75% of gross wages and employers 3.25%, for employees earning up to ₹21,000 a month (₹25,000 for persons with disability). Both are editable in case they change.",
      ],
      [
        "Is PF calculated on basic or gross?",
        "On basic pay plus dearness allowance (and retaining allowance). Under the labour codes, if allowances exceed 50% of total pay, the excess is added back to wages for PF.",
      ],
      [
        "How do I estimate TDS on salary?",
        "Use the income tax or in-hand salary calculator to find the year's tax, then divide by 12 (or by the remaining months).",
      ],
    ],
    related: [
      "in-hand-salary-calculator",
      "salary-calculator",
      "professional-tax-calculator",
      "epf-calculator",
      "overtime-calculator",
    ],
  },
  {
    slug: "overtime-calculator",
    title: "Overtime Calculator",
    description:
      "Overtime pay for hours beyond a threshold at a multiplier, from an hourly rate or monthly wage.",
    keywords: [
      "overtime calculator",
      "overtime pay",
      "ot calculation",
      "double wages overtime",
      "time and a half",
    ],
    seoTitle: "Overtime Calculator - OT Pay at 2× or Any Rate",
    meta: "Calculate overtime pay for hours beyond your regular limit at 2×, 1.5× or any multiplier, from an hourly rate or a monthly wage.",
    intro:
      "Enter the hours worked and the regular hours before overtime starts. Hours above the limit are paid at the ordinary rate times a multiplier. In India, the Factories Act requires overtime at twice the ordinary rate of wages for work beyond 9 hours a day or 48 hours a week.",
    formulas: [
      ["Overtime hours", "max(0, hours worked − regular hours)"],
      ["Overtime pay", "Overtime hours × hourly rate × multiplier"],
      [
        "Hourly rate from monthly wage",
        "Monthly wage ÷ working days ÷ hours per day",
        "Your employer's policy or state rules may use a different divisor.",
      ],
    ],
    example: {
      title: "Example: ₹200 an hour, 54 hours in a week, 48-hour limit, 2×",
      steps: [
        "Regular pay = 48 × ₹200 = ₹9,600",
        "Overtime = 6 × ₹200 × 2 = ₹2,400",
        "Total = ₹12,000",
      ],
    },
    faq: [
      [
        "Who is entitled to double overtime in India?",
        "Workers covered by the Factories Act get twice their ordinary rate of wages for overtime. Shops and establishments laws of each state and the labour codes have their own rules, so check which apply to you.",
      ],
      [
        "What is the ordinary rate of wages?",
        "Basic wages plus allowances, including the cash value of any concessional food grains, but excluding bonus and overtime itself.",
      ],
      [
        "Can I use this for weekly or daily overtime?",
        "Yes. Enter hours worked and the regular limit for the same period: a day (for example 9 hours) or a week (48 hours).",
      ],
    ],
    related: [
      "hourly-wage-calculator",
      "payroll-calculator",
      "salary-calculator",
      "time-duration-calculator",
    ],
  },
  {
    slug: "hourly-wage-calculator",
    title: "Hourly Wage Calculator",
    description:
      "Convert pay between hourly, daily, weekly, monthly and yearly amounts.",
    keywords: [
      "hourly wage calculator",
      "hourly to salary",
      "salary to hourly",
      "per hour rate",
      "annual to monthly salary",
      "daily wage",
    ],
    seoTitle: "Hourly Wage Calculator - Hourly, Monthly & Annual Pay",
    meta: "Convert pay between hourly, daily, weekly, monthly and annual figures using your hours per day, days per week and paid weeks per year.",
    intro:
      "Compare a freelance hourly rate with a monthly salary, or find what your annual CTC works out to per hour. Enter pay for any period and your working pattern to see every other period.",
    formulas: [
      ["Hours per year", "Hours per day × days per week × weeks per year"],
      ["Annual pay", "Hourly rate × hours per year"],
      ["Monthly pay", "Annual pay ÷ 12"],
    ],
    example: {
      title: "Example: ₹500 an hour, 8 hours a day, 5 days a week, 52 weeks",
      steps: [
        "Hours per year = 8 × 5 × 52 = 2,080",
        "Annual = ₹500 × 2,080 = ₹10,40,000",
        "Monthly = ₹86,666.67",
      ],
    },
    faq: [
      [
        "Why is monthly pay not hourly × 160?",
        "Months have different lengths. Dividing annual pay by 12 gives an exact average; 52 weeks × 40 hours ÷ 12 is about 173 hours a month, not 160.",
      ],
      [
        "Should freelancers use fewer weeks?",
        "Yes. If you are not paid for holidays, leave or gaps between projects, reduce paid weeks per year (for example to 46) to compare fairly with a salaried job.",
      ],
      [
        "Does this include tax?",
        "No, it converts gross pay. Use the in-hand salary calculator to see take-home pay after tax and PF.",
      ],
    ],
    related: [
      "salary-calculator",
      "overtime-calculator",
      "in-hand-salary-calculator",
      "payroll-calculator",
    ],
  },
]);
