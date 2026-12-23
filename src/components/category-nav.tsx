import Link from "next/link";
import { categories, categoryHref } from "@/calculators/categories";
import type { CategorySlug } from "@/calculators/types";
import { cn } from "@/lib/cn";
import { ScrollActiveIntoView } from "./scroll-active-into-view";

/** Horizontal, scrollable list of all categories with the current one highlighted. */
export function CategoryNav({ current }: { current: CategorySlug }) {
  return (
    <nav aria-label="Switch category">
      <ScrollActiveIntoView className="relative -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-2 pb-2 sm:flex-wrap">
          {categories.map((c) => {
            const active = c.slug === current;
            return (
              <li key={c.slug} className="shrink-0">
                <Link
                  href={categoryHref(c.slug)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex rounded-full border px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-fg"
                      : "border-border bg-surface text-fg-muted hover:border-primary/50 hover:text-fg",
                  )}
                >
                  {c.shortTitle}
                </Link>
              </li>
            );
          })}
        </ul>
      </ScrollActiveIntoView>
    </nav>
  );
}
