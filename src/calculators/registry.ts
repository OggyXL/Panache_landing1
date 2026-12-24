import { ageCalculator } from "./age/definition";
import { constructionCalculators } from "./construction/definitions";
import { educationCalculators } from "./education/definitions";
import { geometryCalculators } from "./geometry/definitions";
import { healthCalculators } from "./health/definitions";
import { statisticsCalculators } from "./statistics/definitions";
import { travelCalculators } from "./travel/definitions";
import { depositCalculators } from "./deposits/definition";
import { gstCalculator } from "./gst/definition";
import {
  hraCalculator,
  incomeTaxCalculator,
  regimeComparisonCalculator,
} from "./income-tax/definition";
import { interestCalculators } from "./interest/definition";
import { investmentCalculators } from "./investment/definition";
import { loanCalculators } from "./loan/definition";
import { inHandSalaryCalculator, salaryCalculator } from "./salary/definition";
import { dateDifferenceCalculator } from "./date-difference/definition";
import { scientificCalculator } from "./scientific/definition";
import { standardCalculator } from "./standard/definition";
import { converterDefinitions } from "./unit-converters/definitions";
import { ageCalculators, dateTimeCalculators } from "./dates/definitions";
import { basicMathCalculators } from "./basic-math/definitions";
import { percentagesCalculators } from "./percentages/definitions";
import { financeMoreCalculators } from "./finance-more/definitions";
import { businessCalculators } from "./business/definitions";
import { digitalCalculators } from "./digital/definitions";
import { everydayCalculators } from "./everyday/definitions";
import { advancedMathCalculators } from "./advanced-math/definitions";
import { plannedCalculators } from "./catalogue";
import { categories } from "./categories";
import { percentageCalculator } from "./percentage/definition";
import type {
  CalculatorDefinition,
  CalculatorEntry,
  CategorySlug,
} from "./types";

/**
 * Implemented calculators. To ship a new calculator:
 *   1. add src/calculators/<name>/{logic.ts,logic.test.ts,definition.ts,form.tsx}
 *   2. register the definition here
 *   3. register the form in ./forms.tsx
 * Its "planned" catalogue entry (same slug) is then replaced automatically.
 */
export const implementedCalculators: CalculatorDefinition[] = [
  standardCalculator,
  scientificCalculator,
  percentageCalculator,
  ageCalculator,
  dateDifferenceCalculator,
  ...converterDefinitions,
  ...loanCalculators,
  ...interestCalculators,
  ...investmentCalculators,
  ...depositCalculators,
  gstCalculator,
  incomeTaxCalculator,
  regimeComparisonCalculator,
  hraCalculator,
  inHandSalaryCalculator,
  salaryCalculator,
  ...geometryCalculators,
  ...statisticsCalculators,
  ...healthCalculators,
  ...travelCalculators,
  ...educationCalculators,
  ...constructionCalculators,
  ...ageCalculators,
  ...dateTimeCalculators,
  ...basicMathCalculators,
  ...percentagesCalculators,
  ...financeMoreCalculators,
  ...businessCalculators,
  ...digitalCalculators,
  ...everydayCalculators,
  ...advancedMathCalculators,
];

const implementedBySlug = new Map(
  implementedCalculators.map((c) => [c.slug, c]),
);

/** Every calculator in catalogue order, implemented entries replacing planned ones. */
export const allCalculators: CalculatorEntry[] = [
  ...plannedCalculators.map((p) => implementedBySlug.get(p.slug) ?? p),
  // Implemented calculators that were never in the catalogue.
  ...implementedCalculators.filter(
    (c) => !plannedCalculators.some((p) => p.slug === c.slug),
  ),
];

const entryBySlug = new Map(allCalculators.map((c) => [c.slug, c]));

export function calculatorHref(
  entry: Pick<CalculatorEntry, "category" | "slug">,
): string {
  return `/${entry.category}/${entry.slug}`;
}

export function getCalculator(
  category: string,
  slug: string,
): CalculatorDefinition | undefined {
  const entry = implementedBySlug.get(slug);
  return entry && entry.category === category ? entry : undefined;
}

export function getEntry(slug: string): CalculatorEntry | undefined {
  return entryBySlug.get(slug);
}

export function getCalculatorsInCategory(
  category: CategorySlug,
): CalculatorEntry[] {
  return allCalculators.filter((c) => c.category === category);
}

/** Related entries, falling back to other calculators in the same category. */
export function getRelated(
  calculator: CalculatorDefinition,
  limit = 6,
): CalculatorEntry[] {
  const explicit = calculator.related
    .map((slug) => entryBySlug.get(slug))
    .filter((c): c is CalculatorEntry => Boolean(c));
  const sameCategory = getCalculatorsInCategory(calculator.category).filter(
    (c) => c.slug !== calculator.slug && !explicit.includes(c),
  );
  return [...explicit, ...sameCategory].slice(0, limit);
}

export function categoryStats() {
  return categories.map((category) => {
    const entries = getCalculatorsInCategory(category.slug);
    return {
      category,
      total: entries.length,
      available: entries.filter((e) => e.status === "available").length,
    };
  });
}
