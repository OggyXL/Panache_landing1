import Link from "next/link";
import { categories, categoryHref } from "@/calculators/categories";
import { Container } from "@/components/ui/container";
import { ShortcutsButton } from "./keyboard-shortcuts";
import { infoPages } from "@/lib/pages";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <Container className="py-10">
        <nav aria-label="Calculator categories">
          <h2 className="text-sm font-semibold">Categories</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={categoryHref(c.slug)}
                  className="text-fg-muted hover:text-fg"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 text-sm text-fg-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {siteConfig.name}. Calculations run privately in your browser.
            Results are estimates; verify important figures independently.
          </p>
          <nav aria-label="Site information">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {infoPages.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className="hover:text-fg">
                    {page.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/saved" className="hover:text-fg">
                  Your calculators
                </Link>
              </li>
              <li>
                <ShortcutsButton className="inline-flex items-center gap-1.5 hover:text-fg" />
              </li>
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
