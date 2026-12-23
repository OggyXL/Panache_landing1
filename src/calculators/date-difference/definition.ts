import type { CalculatorDefinition } from "../types";

export const dateDifferenceCalculator: CalculatorDefinition = {
  slug: "date-difference-calculator",
  category: "date-time",
  title: "Date Difference Calculator",
  description:
    "Find the exact time between two dates in years, months and days, plus total days, weeks, weekdays, hours and minutes.",
  keywords: [
    "days between dates",
    "date duration",
    "how many days",
    "date calculator",
    "weeks between",
    "months between",
    "duration",
  ],
  status: "available",
  seo: {
    title: "Date Difference Calculator - Days Between Two Dates",
    metaDescription:
      "Calculate the exact difference between two dates in years, months and days, with total days, weeks, weekdays and hours. Handles leap years automatically.",
  },
  content: {
    intro:
      "Choose a start date and an end date to see how much time lies between them. Leap years and different month lengths are handled automatically, and you can choose whether to count the end date.",
    formulas: [
      {
        label: "Total days",
        expression:
          "Total days = end date − start date (+ 1 if the end date is included)",
      },
      {
        label: "Years, months and days",
        expression:
          "Count whole calendar months from the start date, then the remaining days.",
        explanation:
          "If the start day does not exist in a month (for example the 31st), the last day of that month is used.",
      },
      {
        label: "Weeks",
        expression: "Weeks = ⌊total days ÷ 7⌋, remainder = total days mod 7",
      },
    ],
    example: {
      title: "Example: 1 January 2024 to 1 March 2024",
      steps: [
        "January 2024 has 31 days and February 2024 has 29 (leap year)",
        "31 + 29 = 60 days",
        "That is 2 months exactly, or 8 weeks and 4 days",
      ],
    },
    faq: [
      {
        question: "Should I include the end date?",
        answer:
          "Leave it unchecked to measure elapsed time (1 to 2 January is 1 day). Tick it when counting calendar days on which something happens, such as a hotel stay or leave, where both the first and last day count.",
      },
      {
        question: "Are leap years included?",
        answer:
          "Yes. Every calculation uses the real calendar, including 29 February in leap years.",
      },
      {
        question: "What if the end date is before the start date?",
        answer:
          "The dates are swapped automatically and the result shows the time between them.",
      },
      {
        question: "Do weekdays exclude public holidays?",
        answer:
          "No. Weekdays here are simply Monday to Friday. Use the Business Days Calculator to exclude holidays.",
      },
    ],
  },
  related: [
    "days-between-dates-calculator",
    "working-days-calculator",
    "business-days-calculator",
    "date-addition-calculator",
    "age-calculator",
    "countdown-calculator",
  ],
};
