import type { CalculatorDefinition } from "../types";

export const standardCalculator: CalculatorDefinition = {
  slug: "standard-calculator",
  category: "basic",
  title: "Standard Calculator",
  description:
    "A fast online calculator for addition, subtraction, multiplication, division, brackets and percentages, with keyboard support and calculation history.",
  keywords: [
    "basic calculator",
    "simple calculator",
    "arithmetic",
    "add",
    "subtract",
    "multiply",
    "divide",
    "online calculator",
  ],
  status: "available",
  seo: {
    title: "Online Calculator - Free Standard Calculator with History",
    metaDescription:
      "Free online calculator for addition, subtraction, multiplication, division, brackets and percentages. Use your keyboard, copy results and keep a history.",
  },
  content: {
    intro:
      "Type a calculation with your keyboard or tap the keys. The calculator follows the standard order of operations, supports brackets and percentages, shows a live preview as you type and keeps your recent calculations on this device.",
    formulas: [
      {
        label: "Order of operations",
        expression:
          "Brackets → Powers → × and ÷ (left to right) → + and − (left to right)",
        explanation: "So 2 + 3 × 4 = 14, while (2 + 3) × 4 = 20.",
      },
      {
        label: "Percentages",
        expression: "x% = x ÷ 100     a + b% = a + (a × b ÷ 100)",
        explanation:
          "200 × 15% = 30, and 200 + 10% = 220, like a pocket calculator.",
      },
    ],
    example: {
      title: "Example: (1,250 + 750) × 18%",
      steps: [
        "Brackets first: 1,250 + 750 = 2,000",
        "18% = 0.18",
        "2,000 × 0.18 = 360",
      ],
    },
    faq: [
      {
        question: "Can I use my keyboard?",
        answer:
          "Yes. Type numbers and + − * / ( ) % ^, press Enter or = for the result, Backspace to delete and Esc to clear.",
      },
      {
        question: "How does the % key work?",
        answer:
          "On its own, x% means x ÷ 100. After + or −, it means a percentage of the number before it: 200 + 10% = 220 and 200 − 25% = 150.",
      },
      {
        question: "What does Ans mean?",
        answer:
          "Ans is the result of your previous calculation, so you can continue from it, for example Ans × 2.",
      },
      {
        question: "Is my calculation history saved?",
        answer:
          "Your last 30 calculations are stored only in this browser. You can delete single entries or clear the history at any time.",
      },
      {
        question: "Why does 0.1 + 0.2 show 0.3 here?",
        answer:
          "Computers store decimals in binary, which can cause tiny errors like 0.30000000000000004. Results are rounded to 15 significant digits to remove this noise.",
      },
    ],
  },
  related: [
    "scientific-calculator",
    "percentage-calculator",
    "fraction-calculator",
    "square-root-calculator",
    "average-calculator",
  ],
};
