import type { CalculatorDefinition } from "../types";

export const ageCalculator: CalculatorDefinition = {
  slug: "age-calculator",
  category: "age",
  title: "Age Calculator",
  description:
    "Calculate your exact age in years, months and days, the total days you have lived, the weekday you were born and a countdown to your next birthday.",
  keywords: [
    "age",
    "birthday",
    "dob",
    "date of birth",
    "how old am i",
    "born",
    "years old",
  ],
  status: "available",
  seo: {
    title: "Age Calculator - Calculate Your Exact Age Online",
    metaDescription:
      "Calculate your exact age in years, months and days using our free online age calculator. Find your next birthday and total days lived instantly.",
  },
  content: {
    intro:
      "Enter a date of birth to see an exact age based on today's date, or choose another date to find someone's age on a past or future day. All calculations run in your browser.",
    formulas: [
      {
        label: "Years and months",
        expression:
          "Count whole calendar months from the birth date, then split into years (÷ 12) and months.",
      },
      {
        label: "Remaining days",
        expression: "Days = as-of date − (birth date + whole months)",
        explanation:
          "If the birth day does not exist in a month (for example the 31st), the last day of that month is used.",
      },
      {
        label: "Total days lived",
        expression: "Total days = as-of date − birth date",
        explanation:
          "Leap years and different month lengths are included automatically.",
      },
    ],
    example: {
      title: "Example: born on 15 August 2000, as of 23 December 2026",
      steps: [
        "Whole months from 15 Aug 2000 to 15 Dec 2026 = 316 months = 26 years 4 months",
        "Days from 15 Dec 2026 to 23 Dec 2026 = 8 days",
        "Age = 26 years, 4 months, 8 days (9,626 days in total)",
      ],
    },
    faq: [
      {
        question: "How is exact age calculated?",
        answer:
          "We count the whole calendar months between your date of birth and the chosen date, convert them to years and months, then add the remaining days. Leap years and month lengths are handled automatically.",
      },
      {
        question: "What if I was born on 29 February?",
        answer:
          "In years without 29 February, this calculator treats 28 February as your birthday, both for your age and for the next-birthday countdown.",
      },
      {
        question: "Does the result depend on my time zone?",
        answer:
          "The default 'as of' date is today's date on your device. The calculation itself uses calendar dates only, so time zones and daylight-saving changes do not affect it.",
      },
      {
        question: "Is my date of birth stored anywhere?",
        answer:
          "No. The calculation runs entirely in your browser and your date of birth is not sent to any server.",
      },
    ],
  },
  related: [
    "next-birthday-calculator",
    "age-difference-calculator",
    "age-in-days-calculator",
    "birthday-calculator",
    "zodiac-calculator",
    "date-difference-calculator",
  ],
};
