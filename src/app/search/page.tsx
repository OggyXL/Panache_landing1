import { Search } from "lucide-react";
import { Suspense } from "react";
import { categories } from "@/calculators/categories";
import { buildSearchIndex } from "@/calculators/search-index";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Container } from "@/components/ui/container";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { SearchResults } from "./search-results";

export const metadata = pageMetadata({
  title: "Search Calculators",
  description: `Search and filter every ${siteConfig.name} calculator by name, keyword or category.`,
  path: "/search",
  noindex: true,
});

export default function SearchPage() {
  const index = buildSearchIndex();
  const categoryList = categories.map((c) => ({
    slug: c.slug,
    title: c.shortTitle,
  }));

  return (
    <Container className="py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Search", href: "/search" },
        ]}
      />
      <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
        Search calculators
      </h1>
      {/* The query lives in the URL, which is only known in the browser. */}
      <Suspense
        fallback={
          <div className="mt-6 flex h-12 items-center gap-3 rounded-xl border border-border bg-surface px-4 text-fg-muted">
            <Search className="size-5" aria-hidden="true" />
            Loading search…
          </div>
        }
      >
        <SearchResults index={index} categories={categoryList} />
      </Suspense>
    </Container>
  );
}
