import { advancedMathSpecs } from "./advanced-math/specs";
import { everydaySpecs } from "./everyday/specs";
import { digitalSpecs } from "./digital/specs";
import { businessSpecs } from "./business/specs";
import { financeMoreSpecs } from "./finance-more/specs";
import { percentagesSpecs } from "./percentages/specs";
import { basicMathSpecs } from "./basic-math/specs";
import { datesSpecs } from "./dates/specs";
import { constructionSpecs } from "./construction/specs";
import { educationSpecs } from "./education/specs";
import type { FormKey, FormRef } from "./form-loader";
import { geometrySpecs } from "./geometry/specs";
import { healthSpecs } from "./health/specs";
import { loanPresets } from "./loan/definition";
import type { StatsView } from "./statistics/form";
import { travelSpecs } from "./travel/specs";
import { converterQuantities } from "./unit-converters/definitions";

/**
 * The form for each implemented calculator, keyed by slug: which form to
 * load and its props. Rendered by CalculatorFormLoader, which code-splits
 * each form so a page only downloads its own calculator.
 */
const formulaDomains: [Record<string, unknown>, FormKey][] = [
  [geometrySpecs, "geometry"],
  [healthSpecs, "health"],
  [travelSpecs, "travel"],
  [educationSpecs, "education"],
  [constructionSpecs, "construction"],
  [advancedMathSpecs, "advancedMath"],
  [everydaySpecs, "everyday"],
  [digitalSpecs, "digital"],
  [businessSpecs, "business"],
  [financeMoreSpecs, "financeMore"],
  [percentagesSpecs, "percentages"],
  [basicMathSpecs, "basicMath"],
  [datesSpecs, "dates"],
];

const statsViews: Record<string, StatsView> = {
  "statistics-calculator": "summary",
  "mean-calculator": "mean",
  "median-calculator": "median",
  "mode-calculator": "mode",
  "standard-deviation-calculator": "standard-deviation",
  "variance-calculator": "variance",
  "range-calculator": "range",
  "quartile-calculator": "quartile",
  "percentile-calculator": "percentile",
  "correlation-calculator": "correlation",
  "regression-calculator": "regression",
};

export const calculatorForms: Record<string, FormRef> = {
  "standard-calculator": { form: "standard", props: {} },
  "scientific-calculator": { form: "scientific", props: {} },
  "percentage-calculator": { form: "percentage", props: {} },
  "age-calculator": { form: "age", props: {} },
  "date-difference-calculator": { form: "dateDifference", props: {} },
  ...Object.fromEntries(
    Object.entries(loanPresets).map(([slug, preset]): [string, FormRef] => [
      slug,
      { form: "loan", props: { preset } },
    ]),
  ),
  "interest-calculator": { form: "interest", props: {} },
  "compound-interest-calculator": {
    form: "interest",
    props: { mode: "compound" },
  },
  "simple-interest-calculator": { form: "interest", props: { mode: "simple" } },
  "sip-calculator": { form: "investment", props: { kind: "sip" } },
  "lumpsum-calculator": { form: "investment", props: { kind: "lumpsum" } },
  "fd-calculator": { form: "deposit", props: { kind: "fd" } },
  "rd-calculator": { form: "deposit", props: { kind: "rd" } },
  "gst-calculator": { form: "gst", props: {} },
  "income-tax-calculator": { form: "incomeTax", props: { view: "tax" } },
  "old-vs-new-tax-regime-calculator": {
    form: "incomeTax",
    props: { view: "compare" },
  },
  "hra-calculator": { form: "hra", props: {} },
  "in-hand-salary-calculator": { form: "inHandSalary", props: {} },
  "salary-calculator": { form: "pay", props: {} },
  ...Object.fromEntries(
    formulaDomains.flatMap(([specs, form]) =>
      Object.keys(specs).map((slug) => [slug, { form, props: { slug } }]),
    ),
  ),
  ...Object.fromEntries(
    Object.entries(statsViews).map(([slug, view]): [string, FormRef] => [
      slug,
      { form: "statistics", props: { view } },
    ]),
  ),
  "z-score-calculator": { form: "zScore", props: {} },
  "gpa-calculator": { form: "rows", props: { kind: "gpa" } },
  "cgpa-calculator": { form: "rows", props: { kind: "cgpa" } },
  "weighted-average-calculator": { form: "rows", props: { kind: "weighted" } },
  "marks-percentage-calculator": { form: "rows", props: { kind: "marks" } },
  ...Object.fromEntries(
    Object.entries(converterQuantities).map(
      ([slug, quantityId]): [string, FormRef] => [
        slug,
        { form: "converter", props: { quantityId } },
      ],
    ),
  ),
};
