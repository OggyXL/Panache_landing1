import type { Category, CategorySlug } from "./types";

export const categories: Category[] = [
  {
    slug: "basic",
    title: "Basic Calculators",
    shortTitle: "Basic",
    description:
      "Everyday arithmetic: fractions, roots, rounding, primes, LCM, HCF and more.",
    icon: "Calculator",
  },
  {
    slug: "scientific",
    title: "Scientific Calculators",
    shortTitle: "Scientific",
    description:
      "Trigonometry, logarithms, matrices, equations, calculus and more.",
    icon: "FlaskConical",
  },
  {
    slug: "age",
    title: "Age Calculators",
    shortTitle: "Age",
    description:
      "Exact age, birthdays, zodiac signs, retirement dates and age differences.",
    icon: "Cake",
  },
  {
    slug: "date-time",
    title: "Date and Time Calculators",
    shortTitle: "Date & Time",
    description:
      "Date differences, working days, time durations, countdowns and time zones.",
    icon: "CalendarDays",
  },
  {
    slug: "finance",
    title: "Financial Calculators",
    shortTitle: "Finance",
    description:
      "EMI, SIP, FD, GST, income tax, salary and investment calculators.",
    icon: "IndianRupee",
    sensitive: true,
    disclaimer:
      "Results are estimates for planning purposes only and are not financial, tax or legal advice. Check rates and rules with your bank or a qualified professional.",
  },
  {
    slug: "unit-converters",
    title: "Unit Converters",
    shortTitle: "Converters",
    description:
      "Convert length, weight, temperature, area, volume, speed, data and more.",
    icon: "Ruler",
  },
  {
    slug: "travel",
    title: "Distance and Travel Calculators",
    shortTitle: "Travel",
    description:
      "Distance between coordinates, speed, travel time, fuel and trip costs.",
    icon: "Route",
  },
  {
    slug: "health",
    title: "Health and Fitness Calculators",
    shortTitle: "Health",
    description:
      "BMI, BMR, calories, macros, body fat, hydration and heart rate.",
    icon: "HeartPulse",
    sensitive: true,
    disclaimer:
      "These results are informational estimates only. They are not a medical diagnosis or treatment recommendation. Consult a qualified healthcare professional for medical advice.",
  },
  {
    slug: "geometry",
    title: "Math and Geometry Calculators",
    shortTitle: "Geometry",
    description:
      "Area, perimeter, volume and surface area of 2D and 3D shapes.",
    icon: "Shapes",
  },
  {
    slug: "statistics",
    title: "Statistics Calculators",
    shortTitle: "Statistics",
    description:
      "Mean, median, standard deviation, quartiles, z-scores and regression.",
    icon: "ChartColumn",
  },
  {
    slug: "percentage",
    title: "Percentage and Ratio Calculators",
    shortTitle: "Percentage",
    description:
      "Percentages, percentage change, ratios, proportions and discounts.",
    icon: "Percent",
  },
  {
    slug: "education",
    title: "Education and Student Calculators",
    shortTitle: "Education",
    description: "GPA, CGPA, marks percentage, grades and attendance.",
    icon: "GraduationCap",
  },
  {
    slug: "business",
    title: "Business and Marketing Calculators",
    shortTitle: "Business",
    description:
      "Margin, markup, break-even, commission, VAT, payroll and invoices.",
    icon: "Briefcase",
  },
  {
    slug: "construction",
    title: "Construction and Engineering Calculators",
    shortTitle: "Construction",
    description:
      "Concrete, bricks, tiles, paint, steel weight and electrical calculations.",
    icon: "HardHat",
  },
  {
    slug: "digital",
    title: "Digital and Computer Calculators",
    shortTitle: "Digital",
    description:
      "Binary, hex, base conversion, bandwidth, download time and subnets.",
    icon: "Binary",
  },
  {
    slug: "everyday",
    title: "Other Useful Calculators",
    shortTitle: "Everyday",
    description:
      "Tips, split bills, countdowns, random numbers, dice and savings goals.",
    icon: "Sparkles",
  },
];

const bySlug = new Map(categories.map((c) => [c.slug, c]));

export function getCategory(slug: string): Category | undefined {
  return bySlug.get(slug as CategorySlug);
}

export function categoryHref(slug: CategorySlug): string {
  return `/${slug}`;
}
