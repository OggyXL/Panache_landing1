import type { CalculatorDefinition } from "../types";

export const percentageCalculator: CalculatorDefinition = {
  slug: "percentage-calculator",
  category: "percentage",
  title: "Percentage Calculator",
  description:
    "Find X% of a number, work out what percent one number is of another, or calculate the percentage change between two values.",
  keywords: [
    "percent",
    "%",
    "percentage of",
    "percent change",
    "increase",
    "decrease",
    "share",
  ],
  status: "available",
  seo: {
    title: "Percentage Calculator - Percent of a Number, Percent Change",
    metaDescription:
      "Free percentage calculator. Find X% of Y, what percent X is of Y, and the percentage increase or decrease between two numbers, with step-by-step working.",
  },
  content: {
    intro:
      "A percentage expresses a number as a fraction of 100. This calculator handles the three most common percentage questions and shows every step of the working.",
    formulas: [
      {
        label: "X% of Y",
        expression: "Result = (X ÷ 100) × Y",
        explanation: "Convert the percentage to a decimal, then multiply.",
      },
      {
        label: "X is what % of Y",
        expression: "Percentage = (X ÷ Y) × 100",
        explanation: "Divide the part by the whole and multiply by 100.",
      },
      {
        label: "Percentage change",
        expression: "Change % = ((New − Old) ÷ |Old|) × 100",
        explanation:
          "A positive result is an increase; a negative result is a decrease.",
      },
    ],
    example: {
      title: "Example: what is 18% of 2,500?",
      steps: [
        "18 ÷ 100 = 0.18",
        "0.18 × 2,500 = 450",
        "So 18% of 2,500 is 450.",
      ],
    },
    faq: [
      {
        question: "How do I calculate a percentage of a number?",
        answer:
          "Divide the percentage by 100 and multiply by the number. For example, 15% of 80 is 0.15 × 80 = 12.",
      },
      {
        question:
          "How is percentage change different from percentage difference?",
        answer:
          "Percentage change compares a new value with an original value, so direction matters. Percentage difference compares two values symmetrically using their average as the base.",
      },
      {
        question: "Can a percentage be more than 100?",
        answer:
          "Yes. If the part is larger than the whole, the result is above 100%. For example, 300 is 200% of 150.",
      },
      {
        question: "Why can't the original value be zero for percentage change?",
        answer:
          "Percentage change divides by the original value, and division by zero is undefined, so there is no meaningful percentage change from zero.",
      },
    ],
  },
  related: [
    "percentage-increase-calculator",
    "percentage-decrease-calculator",
    "percentage-difference-calculator",
    "discount-calculator",
    "fraction-to-percentage-calculator",
    "marks-percentage-calculator",
  ],
};
