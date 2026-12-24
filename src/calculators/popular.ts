import { implementedCalculators } from "./registry";

/** Hand-picked for the homepage; every calculator is on its category page. */
export const POPULAR_SLUGS = [
  "emi-calculator",
  "income-tax-calculator",
  "sip-calculator",
  "gst-calculator",
  "age-calculator",
  "percentage-calculator",
  "bmi-calculator",
  "fd-calculator",
  "scientific-calculator",
  "cgpa-to-percentage-calculator",
  "in-hand-salary-calculator",
  "length-converter",
];

export function popularCalculators() {
  return POPULAR_SLUGS.map((slug) =>
    implementedCalculators.find((c) => c.slug === slug)!,
  );
}
