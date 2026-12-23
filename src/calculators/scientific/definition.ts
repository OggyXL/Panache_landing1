import type { CalculatorDefinition } from "../types";

export const scientificCalculator: CalculatorDefinition = {
  slug: "scientific-calculator",
  category: "scientific",
  title: "Scientific Calculator",
  description:
    "A free online scientific calculator with trigonometry, inverse trig, logarithms, powers, roots, factorials and constants, in degrees or radians.",
  keywords: [
    "sin",
    "cos",
    "tan",
    "log",
    "ln",
    "trigonometry",
    "exponent",
    "factorial",
    "radians",
    "degrees",
    "engineering",
  ],
  status: "available",
  seo: {
    title: "Scientific Calculator Online - Sin, Cos, Tan, Log, Powers",
    metaDescription:
      "Free scientific calculator with sin, cos, tan, inverse trig, log, ln, powers, roots, factorials, π and e. Degree and radian modes, precision control and history.",
  },
  content: {
    intro:
      "Enter full expressions such as sin(30) + log(100) or 2^10 ÷ 3!, using the keypad or your keyboard. Switch between degrees and radians, choose how many decimal places to show, or switch to scientific notation for very large and very small numbers.",
    formulas: [
      {
        label: "Trigonometry",
        expression: "sin(θ), cos(θ), tan(θ)     θ in degrees or radians",
        explanation:
          "In degree mode, sin(30) = 0.5. In radian mode, sin(π/2) = 1. tan is undefined at 90° + k·180°.",
      },
      {
        label: "Inverse trigonometry",
        expression: "sin⁻¹(x), cos⁻¹(x) for −1 ≤ x ≤ 1;  tan⁻¹(x) for any x",
        explanation: "The result is returned in the selected angle unit.",
      },
      {
        label: "Logarithms",
        expression: "log(x) = log₁₀(x)     ln(x) = logₑ(x)     x > 0",
      },
      {
        label: "Powers, roots and factorial",
        expression: "xʸ,  √x,  ∛x,  n! = 1 × 2 × … × n",
        explanation:
          "Powers are evaluated right to left: 2^3^2 = 2^9 = 512. Factorials need a whole number from 0 to 170.",
      },
    ],
    example: {
      title: "Example: sin(30) + log(1000) in degree mode",
      steps: [
        "sin(30°) = 0.5",
        "log(1000) = 3, because 10³ = 1000",
        "0.5 + 3 = 3.5",
      ],
    },
    faq: [
      {
        question: "How do I switch between degrees and radians?",
        answer:
          "Use the Angle unit switch above the display. It affects sin, cos, tan and the results of the inverse functions.",
      },
      {
        question: "What is the difference between log and ln?",
        answer:
          "log is the base-10 logarithm and ln is the natural logarithm with base e ≈ 2.71828.",
      },
      {
        question: "How do I enter a number in scientific notation?",
        answer:
          "Type it with e, for example 6.02e23 or 1.6e-19, or use the ×10ˣ key.",
      },
      {
        question: "Why is -2^2 equal to -4?",
        answer:
          "Powers are calculated before the minus sign is applied, as in standard mathematical notation. Use (-2)^2 to get 4.",
      },
      {
        question: "Why do I get an error for some inputs?",
        answer:
          "Some operations have no real answer, such as the square root of a negative number, the logarithm of zero or tan(90°). The calculator explains the problem instead of showing a wrong number.",
      },
    ],
  },
  related: [
    "standard-calculator",
    "trigonometry-calculator",
    "logarithm-calculator",
    "exponent-calculator",
    "factorial-calculator",
    "quadratic-equation-calculator",
  ],
};
