import type { CalculatorDefinition, CategorySlug } from "./types";

/** Compact authoring format for calculator definitions. */
export interface DefinitionInput {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  seoTitle: string;
  meta: string;
  intro: string;
  formulas: [label: string, expression: string, explanation?: string][];
  example: { title: string; steps: string[] };
  faq: [question: string, answer: string][];
  related: string[];
}

export function defineAll(
  category: CategorySlug,
  items: DefinitionInput[],
): CalculatorDefinition[] {
  return items.map((d) => ({
    slug: d.slug,
    category,
    title: d.title,
    description: d.description,
    keywords: d.keywords,
    status: "available",
    seo: { title: d.seoTitle, metaDescription: d.meta },
    content: {
      intro: d.intro,
      formulas: d.formulas.map(([label, expression, explanation]) => ({
        label,
        expression,
        explanation,
      })),
      example: d.example,
      faq: d.faq.map(([question, answer]) => ({ question, answer })),
    },
    related: d.related,
  }));
}
