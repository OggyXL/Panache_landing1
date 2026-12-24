export type CategorySlug =
  | "basic"
  | "scientific"
  | "age"
  | "date-time"
  | "finance"
  | "unit-converters"
  | "travel"
  | "health"
  | "geometry"
  | "statistics"
  | "percentage"
  | "education"
  | "business"
  | "construction"
  | "digital"
  | "everyday";

export interface Category {
  slug: CategorySlug;
  title: string;
  /** Short label for nav and cards. */
  shortTitle: string;
  description: string;
  /** lucide-react icon name, resolved in components/category-icon.tsx. */
  icon: string;
  /** Extra notice shown on every calculator page in this category. */
  disclaimer?: string;
  /** Personal inputs (money, health): never saved to history automatically. */
  sensitive?: boolean;
}

/** A calculator that is listed in the catalogue but not implemented yet. */
export interface PlannedCalculator {
  slug: string;
  category: CategorySlug;
  title: string;
  description: string;
  keywords: string[];
  status: "planned";
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** A fully implemented calculator with its own indexable page. */
export interface CalculatorDefinition {
  slug: string;
  category: CategorySlug;
  title: string;
  description: string;
  /** Search keywords and synonyms (lower case). */
  keywords: string[];
  status: "available";
  seo: {
    /** <title>, without the site-name suffix. */
    title: string;
    metaDescription: string;
  };
  /** Explanatory content rendered below the calculator. */
  content: {
    intro: string;
    formulas: { label: string; expression: string; explanation?: string }[];
    example: { title: string; steps: string[] };
    faq: FaqItem[];
  };
  /** Slugs of related calculators (planned or available). */
  related: string[];
}

export type CalculatorEntry = CalculatorDefinition | PlannedCalculator;

/** One labelled line in a result panel. */
export interface ResultRow {
  label: string;
  value: string;
  /** Visually emphasise the main answer. */
  primary?: boolean;
}

export interface CalculationResult {
  rows: ResultRow[];
  steps?: string[];
}
