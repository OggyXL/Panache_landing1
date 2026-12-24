import type { SearchDocument } from "@/lib/search";
import { getCategory } from "./categories";
import { allCalculators, calculatorHref } from "./registry";

/** Serializable search index passed to the client-side search box. */
export function buildSearchIndex(): SearchDocument[] {
  return allCalculators.map((c) => ({
    slug: c.slug,
    title: c.title,
    description: c.description,
    href: calculatorHref(c),
    category: c.category,
    categoryTitle: getCategory(c.category)?.title ?? c.category,
    keywords: c.keywords,
    available: c.status === "available",
  }));
}
