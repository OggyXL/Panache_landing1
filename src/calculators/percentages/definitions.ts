import { defineAll } from "../define";

const changeVsDifference: [string, string] = [
  "What is the difference between percentage change and percentage difference?",
  "Percentage change measures a move from an old value to a new one and divides by the old value. Percentage difference compares two values with no direction and divides by their average, so it is the same whichever value comes first.",
];

export const percentagesCalculators = defineAll("percentage", [
  {
    slug: "percentage-increase-calculator",
    title: "Percentage Increase Calculator",
    description:
      "Find the percentage increase between two values, the new value after an increase, or the original value.",
    keywords: [
      "percentage increase",
      "percent increase",
      "increase by percent",
      "add percentage",
      "markup percentage",
      "salary hike percentage",
    ],
    seoTitle: "Percentage Increase Calculator - % Rise, New & Original",
    meta: "Work out a percentage increase between two numbers, add a percentage to a value, or find the original value before an increase, with steps.",
    intro:
      "Use this calculator for price rises, salary hikes, rent increases or growth. Choose what you want to find: the percentage increase, the new value after adding a percentage, or the original value before the increase.",
    formulas: [
      ["Percentage increase", "(new − original) ÷ original × 100"],
      ["New value", "original × (1 + p ÷ 100)"],
      [
        "Original value",
        "new ÷ (1 + p ÷ 100)",
        "Divide, do not subtract: removing 20% from the new value gives the wrong answer.",
      ],
    ],
    example: {
      title: "Example: rent goes from ₹25,000 to ₹27,500",
      steps: [
        "Increase = 27,500 − 25,000 = 2,500",
        "2,500 ÷ 25,000 = 0.1",
        "Percentage increase = 10%",
      ],
    },
    faq: [
      [
        "How do I add 18% to a price?",
        "Multiply by 1.18. For example ₹1,000 × 1.18 = ₹1,180. For GST invoices, the GST calculator also splits CGST and SGST.",
      ],
      [
        "Why can't I subtract the percentage to get back the original?",
        "The percentage was taken on the original, not the new value. ₹120 after a 20% rise came from ₹120 ÷ 1.2 = ₹100, but 20% less than ₹120 is ₹96.",
      ],
      [
        "Can a percentage increase be more than 100%?",
        "Yes. Going from 50 to 150 is a 200% increase, because the value grew by twice the original.",
      ],
    ],
    related: [
      "percentage-decrease-calculator",
      "percentage-change-calculator",
      "percentage-calculator",
      "gst-calculator",
    ],
  },
  {
    slug: "percentage-decrease-calculator",
    title: "Percentage Decrease Calculator",
    description:
      "Find the percentage decrease between two values, the value after a decrease, or the original value.",
    keywords: [
      "percentage decrease",
      "percent decrease",
      "decrease by percent",
      "subtract percentage",
      "percentage drop",
      "reduction percentage",
    ],
    seoTitle: "Percentage Decrease Calculator - % Drop, New & Original",
    meta: "Work out a percentage decrease between two numbers, take a percentage off a value, or find the original value before a decrease, with steps.",
    intro:
      "Use this calculator for price cuts, falling sales, weight loss or any reduction. Choose whether to find the percentage decrease, the value after the decrease, or the value before it.",
    formulas: [
      ["Percentage decrease", "(original − new) ÷ original × 100"],
      ["New value", "original × (1 − p ÷ 100)"],
      ["Original value", "new ÷ (1 − p ÷ 100)"],
    ],
    example: {
      title: "Example: a price falls from ₹1,200 to ₹900",
      steps: [
        "Decrease = 1,200 − 900 = 300",
        "300 ÷ 1,200 = 0.25",
        "Percentage decrease = 25%",
      ],
    },
    faq: [
      [
        "Can a decrease be more than 100%?",
        "Not for a quantity that cannot go below zero. A 100% decrease takes any value to zero.",
      ],
      [
        "Does a 20% fall followed by a 20% rise get me back?",
        "No. ₹100 falls to ₹80, and 20% of ₹80 is only ₹16, so you end at ₹96. To recover a 20% fall you need a 25% rise.",
      ],
      [
        "What about discounts on a price tag?",
        "The discount percentage calculator handles prices in rupees, including stacked offers like 50% + 10% off.",
      ],
    ],
    related: [
      "percentage-increase-calculator",
      "percentage-change-calculator",
      "discount-percentage-calculator",
      "percentage-calculator",
    ],
  },
  {
    slug: "percentage-difference-calculator",
    title: "Percentage Difference Calculator",
    description:
      "Percentage difference between two values, measured against their average.",
    keywords: [
      "percentage difference",
      "percent difference",
      "difference between two numbers in percent",
      "compare two values",
      "relative difference",
    ],
    seoTitle: "Percentage Difference Calculator - Compare Two Values",
    meta: "Find the percentage difference between two numbers using |A − B| ÷ average × 100, and see how it compares with the percentage change each way.",
    intro:
      "Percentage difference compares two values when neither is the starting point, such as prices at two shops or results from two experiments. It divides the gap by the average of both values, so swapping them gives the same answer.",
    formulas: [
      ["Percentage difference", "|A − B| ÷ ((A + B) ÷ 2) × 100"],
      [
        "Percentage change (for comparison)",
        "(B − A) ÷ |A| × 100",
        "Change depends on which value is the 'before'.",
      ],
    ],
    example: {
      title: "Example: ₹120 at one shop and ₹150 at another",
      steps: [
        "|120 − 150| = 30",
        "Average = (120 + 150) ÷ 2 = 135",
        "30 ÷ 135 × 100 = 22.22%",
      ],
    },
    faq: [
      changeVsDifference,
      [
        "Why are the change from A to B and from B to A different?",
        "Each uses its own starting value as the base. From 120 to 150 is +25%, but from 150 to 120 is −20%. Percentage difference avoids this by using the average.",
      ],
      [
        "Can I use it with negative numbers?",
        "Not reliably: if the two values average to zero the result is undefined, and with mixed signs it is hard to interpret. It is meant for positive quantities.",
      ],
    ],
    related: [
      "percentage-change-calculator",
      "percentage-increase-calculator",
      "percentage-calculator",
      "average-calculator",
    ],
  },
  {
    slug: "percentage-change-calculator",
    title: "Percentage Change Calculator",
    description:
      "Percentage change from an old value to a new one, and the overall effect of several changes in a row.",
    keywords: [
      "percentage change",
      "percent change",
      "change in percentage",
      "growth rate",
      "successive percentage change",
      "net percentage change",
    ],
    seoTitle: "Percentage Change Calculator - Old to New Value in %",
    meta: "Calculate the percentage change from an old value to a new one, or combine several percentage changes in a row, like +10% then −10%.",
    intro:
      "Enter an old and a new value to see the change as a percentage, with the direction and the reverse change. The second mode combines several changes, showing why +10% followed by −10% is a 1% loss, not zero.",
    formulas: [
      ["Percentage change", "(new − old) ÷ |old| × 100"],
      [
        "Several changes",
        "overall = (1 + p₁/100) × (1 + p₂/100) × … − 1",
        "Changes multiply; they do not add.",
      ],
    ],
    example: {
      title: "Example: sales rise from 80 to 100 units",
      steps: [
        "Change = 100 − 80 = 20",
        "20 ÷ 80 × 100 = 25%",
        "A 25% increase",
      ],
    },
    faq: [
      changeVsDifference,
      [
        "Why is +10% then −10% not zero?",
        "The second change applies to the new, larger value. 100 → 110 → 99, so the overall change is −1%.",
      ],
      [
        "What if the old value is zero?",
        "A change from zero has no percentage, because you cannot divide by zero. Describe it as an absolute change instead.",
      ],
      [
        "Is percentage change the same as percentage points?",
        "No. An interest rate going from 8% to 10% is a rise of 2 percentage points but a 25% increase in the rate.",
      ],
    ],
    related: [
      "percentage-increase-calculator",
      "percentage-decrease-calculator",
      "percentage-difference-calculator",
      "cagr-calculator",
    ],
  },
  {
    slug: "ratio-simplifier",
    title: "Ratio Simplifier",
    description:
      "Reduce a ratio of two or more parts, including decimals, to its simplest whole-number form.",
    keywords: [
      "simplify ratio",
      "ratio simplifier",
      "reduce ratio",
      "simplest form ratio",
      "ratio in lowest terms",
    ],
    seoTitle: "Ratio Simplifier - Reduce Ratios to Simplest Form",
    meta: "Simplify any ratio such as 12:18 or 1.5:2:4 to lowest whole-number terms. See the HCF used, the unit ratio 1:n and the fraction form.",
    intro:
      "Enter a ratio with two or more parts separated by colons. Decimals are turned into whole numbers first, then every part is divided by the highest common factor.",
    formulas: [
      ["Simplify", "a : b = (a ÷ HCF) : (b ÷ HCF)"],
      [
        "Decimals",
        "Multiply every part by the same power of 10 first",
        "1.5 : 2 = 15 : 20 = 3 : 4",
      ],
      ["Unit ratio", "a : b = 1 : (b ÷ a)"],
    ],
    example: {
      title: "Example: 12 : 18",
      steps: [
        "HCF(12, 18) = 6",
        "12 ÷ 6 = 2 and 18 ÷ 6 = 3",
        "12 : 18 = 2 : 3",
      ],
    },
    faq: [
      [
        "Can I simplify a ratio with three parts?",
        "Yes. Enter up to 10 parts, such as 12:18:24, which simplifies to 2:3:4.",
      ],
      [
        "How do I simplify a ratio with decimals?",
        "Multiply every part by 10, 100 and so on until they are whole numbers, then divide by the HCF. The calculator does this for you.",
      ],
      [
        "What is a unit ratio?",
        "The same ratio scaled so the first part is 1, such as 2 : 3 = 1 : 1.5. It is handy for comparing ratios.",
      ],
    ],
    related: [
      "ratio-calculator",
      "proportion-calculator",
      "hcf-gcd-calculator",
      "fraction-calculator",
    ],
  },
  {
    slug: "ratio-calculator",
    title: "Ratio Calculator",
    description:
      "Share an amount in a ratio, scale a ratio to a known part, or multiply a ratio by a factor.",
    keywords: [
      "ratio calculator",
      "divide in ratio",
      "share in ratio",
      "scale ratio",
      "ratio of three numbers",
      "profit sharing ratio",
    ],
    seoTitle: "Ratio Calculator - Share an Amount & Scale Ratios",
    meta: "Divide an amount in a ratio like 2:3:5, scale a ratio when you know one part, or multiply it by a factor. Supports up to 10 parts, with steps.",
    intro:
      "Split money, ingredients or profit in a given ratio, or scale a recipe or mix when you know one of the quantities. Ratios can have two to ten parts and decimal values.",
    formulas: [
      ["Share an amount", "share = amount × part ÷ (sum of parts)"],
      [
        "Scale to a known part",
        "factor = known value ÷ its ratio part; each part × factor",
      ],
    ],
    example: {
      title: "Example: share ₹50,000 in the ratio 2 : 3 : 5",
      steps: [
        "Total parts = 2 + 3 + 5 = 10",
        "One part = 50,000 ÷ 10 = 5,000",
        "Shares: ₹10,000, ₹15,000 and ₹25,000",
      ],
    },
    faq: [
      [
        "How do partners share profit in a ratio?",
        "Add the ratio parts, divide the profit by that total to get one part, then multiply by each partner's number of parts. Use the 'Share an amount' mode.",
      ],
      [
        "How do I scale a recipe?",
        "Use 'Scale to a known part': enter the recipe ratio, which ingredient you know, and the amount you have. Every other quantity is scaled by the same factor.",
      ],
      [
        "What if the shares do not add up exactly?",
        "When the amount does not divide evenly, shares are shown to several decimal places. If you round to whole rupees, adjust one share by the rounding difference.",
      ],
    ],
    related: [
      "ratio-simplifier",
      "proportion-calculator",
      "percentage-split-calculator",
      "split-bill-calculator",
    ],
  },
  {
    slug: "proportion-calculator",
    title: "Proportion Calculator",
    description:
      "Solve a/b = c/d for any one missing value by cross-multiplication.",
    keywords: [
      "proportion calculator",
      "solve proportion",
      "cross multiplication",
      "rule of three",
      "unitary method",
      "find missing value",
    ],
    seoTitle: "Proportion Calculator - Solve a/b = c/d for x",
    meta: "Solve any proportion a/b = c/d by leaving one value empty. Uses cross-multiplication (the rule of three) and shows the working.",
    intro:
      "Fill in three of the four values and leave the unknown one empty. This is the rule of three, or unitary method, used for recipes, map scales, unit prices and currency conversions.",
    formulas: [
      ["Proportion", "a / b = c / d"],
      ["Cross-multiplication", "a × d = b × c"],
      ["Solving", "d = b × c ÷ a, a = b × c ÷ d, b = a × d ÷ c, c = a × d ÷ b"],
    ],
    example: {
      title: "Example: 3/4 = 6/d",
      steps: ["3 × d = 4 × 6", "d = 24 ÷ 3", "d = 8"],
    },
    faq: [
      [
        "What is the rule of three?",
        "If 3 kg cost ₹240, how much do 5 kg cost? Write 3/240 = 5/x and cross-multiply: x = 240 × 5 ÷ 3 = ₹400.",
      ],
      [
        "Which value should I leave empty?",
        "Any one of a, b, c or d. Exactly three must be filled in.",
      ],
      [
        "Does it work for inverse proportion?",
        "No. When one quantity rises as the other falls (more workers, fewer days), the products are equal instead: a × b = c × d.",
      ],
    ],
    related: [
      "ratio-calculator",
      "ratio-simplifier",
      "percentage-calculator",
      "fraction-calculator",
    ],
  },
  {
    slug: "fraction-to-percentage-calculator",
    title: "Fraction to Percentage Calculator",
    description:
      "Convert a fraction or mixed number to a percentage, and a percentage back to a simplified fraction.",
    keywords: [
      "fraction to percentage",
      "fraction to percent",
      "convert fraction to percent",
      "percentage to fraction",
      "mixed number to percent",
    ],
    seoTitle: "Fraction to Percentage Calculator - and Back to Fraction",
    meta: "Convert fractions like 3/8 or 1 1/4 to a percentage, with recurring digits shown exactly. Also converts percentages back to simplified fractions.",
    intro:
      "Type a fraction, mixed number or decimal to see it as a percentage, including the exact recurring form such as 33.(3)%. Switch mode to turn a percentage into a fraction in lowest terms.",
    formulas: [
      ["Fraction to percentage", "n/d × 100%"],
      [
        "Percentage to fraction",
        "p% = p/100, then simplify",
        "12.5% = 12.5/100 = 125/1000 = 1/8",
      ],
    ],
    example: {
      title: "Example: 3/8 as a percentage",
      steps: ["3 ÷ 8 = 0.375", "0.375 × 100 = 37.5%"],
    },
    faq: [
      [
        "What is 1/3 as a percentage?",
        "33.333…%, written 33.(3)% here because the 3 repeats forever. Rounded, it is 33.33%.",
      ],
      [
        "How do I convert a mixed number?",
        "Turn it into an improper fraction first: 1 1/4 = 5/4 = 1.25 = 125%. You can type 1 1/4 directly.",
      ],
      [
        "Can a percentage be more than 100%?",
        "Yes. Any fraction greater than 1, such as 3/2, is more than 100% (150%).",
      ],
    ],
    related: [
      "percentage-to-decimal-calculator",
      "fraction-calculator",
      "percentage-calculator",
      "marks-percentage-calculator",
    ],
  },
  {
    slug: "percentage-to-decimal-calculator",
    title: "Percentage to Decimal Calculator",
    description:
      "Convert a percentage to a decimal and a decimal to a percentage, with the fraction form.",
    keywords: [
      "percentage to decimal",
      "percent to decimal",
      "decimal to percentage",
      "convert percent",
      "percentage as a decimal",
    ],
    seoTitle: "Percentage to Decimal Calculator - Percent ⇄ Decimal",
    meta: "Convert any percentage to a decimal (7.5% = 0.075) or a decimal to a percentage, exactly, and see the equivalent simplified fraction.",
    intro:
      "Percentages are hundredths, so converting is a matter of moving the decimal point two places. This converter does it exactly, in either direction, and also gives the fraction.",
    formulas: [
      ["Percentage to decimal", "decimal = p ÷ 100"],
      ["Decimal to percentage", "p = decimal × 100"],
    ],
    example: {
      title: "Example: 7.5% as a decimal",
      steps: ["7.5 ÷ 100 = 0.075", "As a fraction: 75/1000 = 3/40"],
    },
    faq: [
      [
        "Why convert a percentage to a decimal?",
        "To calculate with it. 18% of ₹2,000 is 0.18 × 2,000 = ₹360.",
      ],
      [
        "What is 150% as a decimal?",
        "1.5. Percentages over 100 become decimals over 1.",
      ],
      [
        "What is 0.5% as a decimal?",
        "0.005. Move the point two places left: 0.5 → 0.005.",
      ],
    ],
    related: [
      "fraction-to-percentage-calculator",
      "percentage-calculator",
      "decimal-calculator",
      "rounding-calculator",
    ],
  },
  {
    slug: "discount-percentage-calculator",
    title: "Discount Percentage Calculator",
    description:
      "Find the discount percentage from the MRP and sale price, the sale price, the original price, or stacked offers.",
    keywords: [
      "discount percentage",
      "discount calculator",
      "sale price",
      "percent off",
      "mrp discount",
      "extra discount",
    ],
    seoTitle: "Discount Percentage Calculator - % Off, Sale & MRP",
    meta: "Find the discount percentage from MRP and sale price, the price after a discount, the original price, or the real discount on stacked offers like 50% + 10%.",
    intro:
      "Check how much you really save while shopping. Enter the MRP and the price you pay to see the discount percentage, or work out the sale price, the original price, or the true effect of combined offers.",
    formulas: [
      ["Discount %", "(MRP − sale price) ÷ MRP × 100"],
      ["Sale price", "MRP × (1 − d ÷ 100)"],
      ["Original price", "sale price ÷ (1 − d ÷ 100)"],
      [
        "Stacked discounts",
        "effective = 1 − (1 − d₁/100)(1 − d₂/100)…",
        "Flat 50% + extra 10% = 1 − 0.5 × 0.9 = 55% off.",
      ],
    ],
    example: {
      title: "Example: MRP ₹2,499, sale price ₹1,749",
      steps: ["Saving = 2,499 − 1,749 = ₹750", "750 ÷ 2,499 × 100 = 30.01%"],
    },
    faq: [
      [
        "Is 50% + 10% off the same as 60% off?",
        "No. The extra 10% applies to the already halved price, so the total discount is 55%. On ₹5,000 you pay ₹2,250, not ₹2,000.",
      ],
      [
        "Is the discount taken on the MRP?",
        "Usually, yes. In India the MRP includes all taxes, and shops cannot charge more than it. Check the bill to see which price a discount was applied to.",
      ],
      [
        "How do I find the price before a discount?",
        "Divide the sale price by (1 − discount ÷ 100). ₹1,749 after 30% off was ₹1,749 ÷ 0.7 = ₹2,498.57.",
      ],
    ],
    related: [
      "discount-calculator",
      "percentage-decrease-calculator",
      "percentage-calculator",
      "gst-calculator",
      "profit-and-loss-calculator",
    ],
  },
]);
