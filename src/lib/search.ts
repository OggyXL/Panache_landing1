/**
 * Calculator search: exact names, partial names, keywords, synonyms and
 * category names. Pure and framework-free, so it runs on the server or in
 * the browser and is unit-tested.
 */

export interface SearchDocument {
  slug: string;
  title: string;
  description: string;
  href: string;
  category: string;
  categoryTitle: string;
  keywords: string[];
  available: boolean;
}

/** Query words that should also match other words. */
const SYNONYMS: Record<string, string[]> = {
  loan: ["emi", "mortgage", "instalment", "installment"],
  mortgage: ["home loan", "loan"],
  emi: ["loan", "instalment"],
  birthday: ["age", "birth", "dob"],
  born: ["age", "birthday"],
  dob: ["age", "birthday"],
  percent: ["percentage", "%"],
  "%": ["percentage", "percent"],
  tax: ["gst", "vat", "income tax", "tds"],
  weight: ["mass", "bmi"],
  bmi: ["body mass index"],
  convert: ["converter"],
  conversion: ["converter"],
  average: ["mean"],
  interest: ["fd", "rd", "compound", "simple"],
  investment: ["sip", "lumpsum", "cagr", "roi"],
  salary: ["ctc", "pay", "wage", "payroll"],
  date: ["days", "calendar"],
  time: ["duration", "hours"],
};

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9%]+/g, " ")
    .trim();
}

function expand(term: string): string[] {
  return [term, ...(SYNONYMS[term] ?? []).map(normalise)];
}

function scoreDocument(
  doc: SearchDocument,
  terms: string[],
  phrase: string,
): number {
  const title = normalise(doc.title);
  const keywords = doc.keywords.map(normalise);
  const category = normalise(doc.categoryTitle);

  let score = 0;
  if (title === phrase) score += 100;
  else if (title.startsWith(phrase)) score += 60;
  else if (title.includes(phrase)) score += 40;

  for (const term of terms) {
    const variants = expand(term);
    let best = 0;
    for (const [i, v] of variants.entries()) {
      const weight = i === 0 ? 1 : 0.6; // synonyms count a little less
      if (title.split(" ").some((w) => w.startsWith(v)))
        best = Math.max(best, 20 * weight);
      else if (title.includes(v)) best = Math.max(best, 12 * weight);
      if (keywords.some((k) => k === v)) best = Math.max(best, 15 * weight);
      else if (keywords.some((k) => k.startsWith(v)))
        best = Math.max(best, 10 * weight);
      if (category.split(" ").some((w) => w.startsWith(v)))
        best = Math.max(best, 6 * weight);
    }
    if (best === 0) return 0; // every query term must match something
    score += best;
  }
  return score;
}

export function searchCalculators(
  docs: SearchDocument[],
  query: string,
  limit = 10,
): SearchDocument[] {
  const phrase = normalise(query);
  if (!phrase) return [];
  const terms = phrase.split(" ");
  return docs
    .map((doc) => ({ doc, score: scoreDocument(doc, terms, phrase) }))
    .filter((r) => r.score > 0)
    .sort(
      (a, b) =>
        // Usable calculators first, then relevance, then alphabetical.
        Number(b.doc.available) - Number(a.doc.available) ||
        b.score - a.score ||
        a.doc.title.localeCompare(b.doc.title),
    )
    .slice(0, limit)
    .map((r) => r.doc);
}

/**
 * The full results list for the search page: matches for `query` (or every
 * calculator when it is empty), optionally limited to one category.
 */
export function browseCalculators(
  docs: SearchDocument[],
  query: string,
  category?: string | null,
): SearchDocument[] {
  const inCategory = category
    ? docs.filter((d) => d.category === category)
    : docs;
  if (normalise(query)) return searchCalculators(inCategory, query, Infinity);
  return [...inCategory].sort(
    (a, b) =>
      Number(b.available) - Number(a.available) ||
      a.title.localeCompare(b.title),
  );
}

/** How many results each category would have for `query`. */
export function countByCategory(
  docs: SearchDocument[],
  query: string,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const doc of browseCalculators(docs, query))
    counts.set(doc.category, (counts.get(doc.category) ?? 0) + 1);
  return counts;
}
