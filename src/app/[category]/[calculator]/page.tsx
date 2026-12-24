import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryHref, getCategory } from "@/calculators/categories";
import { CalculatorFormLoader } from "@/calculators/form-loader";
import { calculatorForms } from "@/calculators/forms";
import {
  calculatorHref,
  getCalculator,
  getRelated,
  implementedCalculators,
} from "@/calculators/registry";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CalculatorProvider } from "@/components/calculator/calculator-context";
import { FavoriteButton } from "@/components/calculator/favorite-button";
import { CalculatorCard } from "@/components/calculator-card";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Notice } from "@/components/ui/notice";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/[category]/[calculator]">;

/** Only implemented calculators get pages; planned ones would be thin content. */
export function generateStaticParams() {
  return implementedCalculators.map((c) => ({
    category: c.category,
    calculator: c.slug,
  }));
}

async function load(params: Props["params"]) {
  const { category, calculator } = await params;
  return getCalculator(category, calculator);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const calc = await load(params);
  if (!calc) return {};
  return pageMetadata({
    title: calc.seo.title,
    description: calc.seo.metaDescription,
    path: calculatorHref(calc),
    keywords: calc.keywords,
  });
}

export default async function CalculatorPage({ params }: Props) {
  const calc = await load(params);
  const category = calc && getCategory(calc.category);
  const formRef = calc && calculatorForms[calc.slug];
  if (!calc || !category || !formRef) notFound();

  const { content } = calc;
  const related = getRelated(calc);

  return (
    <Container className="py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: category.title, href: categoryHref(category.slug) },
          { name: calc.title, href: calculatorHref(calc) },
        ]}
      />

      <header className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            {calc.title}
          </h1>
          <p className="mt-3 text-lg text-fg-muted print:hidden">
            {calc.description}
          </p>
        </div>
        <FavoriteButton slug={calc.slug} title={calc.title} />
      </header>

      {category.disclaimer && (
        <Notice tone="warning" className="mt-6 print:text-xs">
          {category.disclaimer}
        </Notice>
      )}

      <Card className="mt-6 print:border-0 print:p-0 print:shadow-none">
        <CalculatorProvider
          info={{
            slug: calc.slug,
            title: calc.title,
            href: calculatorHref(calc),
            sensitive: category.sensitive === true,
          }}
        >
          <CalculatorFormLoader formRef={formRef} />
        </CalculatorProvider>
      </Card>

      <div className="mt-12 grid gap-10 lg:grid-cols-3 print:hidden">
        <article className="flex flex-col gap-10 lg:col-span-2">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-xl font-semibold">
              About the {calc.title}
            </h2>
            <p className="mt-3 text-fg-muted">{content.intro}</p>
          </section>

          <section aria-labelledby="formula-heading">
            <h2 id="formula-heading" className="text-xl font-semibold">
              Formula
            </h2>
            <dl className="mt-4 flex flex-col gap-4">
              {content.formulas.map((formula) => (
                <div
                  key={formula.label}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <dt className="font-medium">{formula.label}</dt>
                  <dd className="mt-2">
                    <code className="block rounded-lg bg-surface-muted px-3 py-2 font-mono text-sm">
                      {formula.expression}
                    </code>
                    {formula.explanation && (
                      <p className="mt-2 text-sm text-fg-muted">
                        {formula.explanation}
                      </p>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="example-heading">
            <h2 id="example-heading" className="text-xl font-semibold">
              {content.example.title}
            </h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-fg-muted">
              {content.example.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-xl font-semibold">
              Frequently asked questions
            </h2>
            <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
              {content.faq.map((item) => (
                <details key={item.question} className="group p-4">
                  <summary className="cursor-pointer font-medium marker:text-fg-muted">
                    {item.question}
                  </summary>
                  <p className="mt-2 text-fg-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </article>

        <aside aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-xl font-semibold">
            Related calculators
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {related.map((entry) => (
              <li key={entry.slug}>
                <CalculatorCard entry={entry} />
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Container>
  );
}
