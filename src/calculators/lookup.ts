import { getCategory } from "./categories";
import { calculatorHref, implementedCalculators } from "./registry";

/** What the browser needs to show a saved or recent calculator. */
export interface CalculatorLink {
  title: string;
  href: string;
  category: string;
}

export type CalculatorLookup = Record<string, CalculatorLink>;

/**
 * Titles and links of every working calculator, so slugs kept in local
 * storage always show the current name (and vanish if a page is removed).
 */
export function calculatorLookup(): CalculatorLookup {
  return Object.fromEntries(
    implementedCalculators.map((c) => [
      c.slug,
      {
        title: c.title,
        href: calculatorHref(c),
        category: getCategory(c.category)?.shortTitle ?? c.category,
      },
    ]),
  );
}
