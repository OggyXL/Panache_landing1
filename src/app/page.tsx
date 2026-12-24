import { Keyboard, ListChecks, ShieldCheck, Smartphone } from "lucide-react";
import Link from "next/link";
import { categoryHref } from "@/calculators/categories";
import { calculatorLookup } from "@/calculators/lookup";
import { popularCalculators } from "@/calculators/popular";
import { categoryStats } from "@/calculators/registry";

import { CalculatorCard } from "@/components/calculator-card";
import { CategoryIcon } from "@/components/category-icon";
import { JsonLd } from "@/components/json-ld";
import { SearchBox } from "@/components/search-box";
import { Container } from "@/components/ui/container";
import { YourCalculators } from "@/components/your-calculators";
import { siteConfig } from "@/lib/site";

const features = [
  {
    icon: ShieldCheck,
    title: "Private by design",
    text: "Calculations run in your browser. Your numbers are never sent to a server.",
  },
  {
    icon: ListChecks,
    title: "Tested formulas",
    text: "Every formula is unit-tested, with the formula and working steps shown on the page.",
  },
  {
    icon: Smartphone,
    title: "Works everywhere",
    text: "Fast on mobile, tablet and desktop, with light and dark themes.",
  },
  {
    icon: Keyboard,
    title: "Keyboard friendly",
    text: "Press / to search, Enter to calculate, Esc to reset and ? for every shortcut.",
  },
];

export default function HomePage() {
  const stats = categoryStats();
  const total = stats.reduce((sum, s) => sum + s.total, 0);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: siteConfig.name,
          url: siteConfig.url,
          description: siteConfig.description,
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <section className="border-b border-border bg-surface">
        <Container className="py-14 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">
              Free online calculators for every everyday question
            </h1>
            <p className="mt-4 text-lg text-pretty text-fg-muted">
              {siteConfig.description}
            </p>
            <SearchBox size="lg" className="mx-auto mt-8 max-w-xl text-left" />
            <p className="mt-3 text-sm text-fg-muted">
              {total}+ calculators across {stats.length} categories. Press{" "}
              <kbd className="rounded border border-border px-1">/</kbd> to
              search.
            </p>
          </div>
        </Container>
      </section>

      <Container className="py-12">
        <YourCalculators lookup={calculatorLookup()} />
        <section aria-labelledby="popular-heading">
          <h2 id="popular-heading" className="text-xl font-semibold">
            Popular calculators
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popularCalculators().map((c) => (
              <li key={c.slug}>
                <CalculatorCard entry={c} />
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="categories-heading"
          id="categories"
          className="mt-14 scroll-mt-24"
        >
          <h2 id="categories-heading" className="text-xl font-semibold">
            Browse by category
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(({ category, total, available }) => (
              <li key={category.slug}>
                <Link
                  href={categoryHref(category.slug)}
                  className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 shadow-xs transition-colors hover:border-primary/50"
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <CategoryIcon name={category.icon} className="size-5" />
                  </span>
                  <span className="font-medium group-hover:text-primary">
                    {category.title}
                  </span>
                  <span className="text-sm text-fg-muted">
                    {category.description}
                  </span>
                  <span className="mt-auto text-xs text-fg-muted">
                    {total} calculators
                    {available > 0 ? ` · ${available} available` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="why-heading" className="mt-14">
          <h2 id="why-heading" className="text-xl font-semibold">
            Why {siteConfig.name}
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-medium">{title}</h3>
                <p className="mt-1 text-sm text-fg-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
