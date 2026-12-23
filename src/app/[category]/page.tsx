import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  categories,
  categoryHref,
  getCategory,
} from "@/calculators/categories";
import { getCalculatorsInCategory } from "@/calculators/registry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CalculatorCard } from "@/components/calculator-card";
import { CategoryIcon } from "@/components/category-icon";
import { CategoryNav } from "@/components/category-nav";
import { Container } from "@/components/ui/container";
import { Notice } from "@/components/ui/notice";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[category]">): Promise<Metadata> {
  const category = getCategory((await params).category);
  if (!category) return {};
  return pageMetadata({
    title: `${category.title} - Free Online Tools`,
    description: `${category.description} Free, accurate and private ${category.title.toLowerCase()} by ${siteConfig.name}.`,
    path: categoryHref(category.slug),
  });
}

export default async function CategoryPage({
  params,
}: PageProps<"/[category]">) {
  const category = getCategory((await params).category);
  if (!category) notFound();

  const entries = getCalculatorsInCategory(category.slug);
  const available = entries.filter((e) => e.status === "available").length;
  const sorted = [...entries].sort((a, b) =>
    a.status === b.status ? 0 : a.status === "available" ? -1 : 1,
  );

  return (
    <Container className="py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: category.title, href: categoryHref(category.slug) },
        ]}
      />
      <header className="mt-6 flex items-start gap-4">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <CategoryIcon name={category.icon} className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {category.title}
          </h1>
          <p className="mt-2 text-fg-muted">{category.description}</p>
        </div>
      </header>
      <div className="mt-6">
        <CategoryNav current={category.slug} />
      </div>
      {category.disclaimer && (
        <Notice tone="warning" className="mt-6">
          {category.disclaimer}
        </Notice>
      )}
      <p className="mt-6 text-sm text-fg-muted">
        {available > 0 ? `${available} available now · ` : ""}
        {entries.length} calculators in this category
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((entry) => (
          <li key={entry.slug}>
            <CalculatorCard entry={entry} />
          </li>
        ))}
      </ul>
    </Container>
  );
}
