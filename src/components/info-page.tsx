import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Container } from "@/components/ui/container";

interface InfoPageProps {
  title: string;
  href: string;
  /** e.g. "23 December 2026" for policies. */
  updated?: string;
  children: ReactNode;
}

/** Layout for text pages such as About and Privacy. */
export function InfoPage({ title, href, updated, children }: InfoPageProps) {
  return (
    <Container className="py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: title, href },
        ]}
      />
      <article className="mt-6 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {updated && (
          <p className="mt-2 text-sm text-fg-muted">Last updated: {updated}</p>
        )}
        <div className="mt-8 flex flex-col gap-4 leading-relaxed text-fg-muted [&_a]:text-primary [&_a]:underline [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-fg [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-fg">
          {children}
        </div>
      </article>
    </Container>
  );
}
