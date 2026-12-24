"use client";

import { ArrowRight, Clock, Star } from "lucide-react";
import Link from "next/link";
import type { CalculatorLookup } from "@/calculators/lookup";
import { useLocalStore } from "@/lib/local-store";
import { favoritesStore, recentStore } from "@/lib/user-data";

const SHOWN = 6;

/** Favorites and recently used calculators; renders nothing for new visitors. */
export function YourCalculators({ lookup }: { lookup: CalculatorLookup }) {
  const favorites = useLocalStore(favoritesStore).filter((s) => lookup[s]);
  const recent = useLocalStore(recentStore)
    .filter((s) => lookup[s] && !favorites.includes(s))
    .slice(0, SHOWN);
  if (favorites.length === 0 && recent.length === 0) return null;

  const items = [
    ...favorites.slice(0, SHOWN).map((slug) => ({ slug, favorite: true })),
    ...recent.map((slug) => ({ slug, favorite: false })),
  ];

  return (
    <section aria-labelledby="yours-heading" className="mb-14">
      <div className="flex items-center justify-between gap-3">
        <h2 id="yours-heading" className="text-xl font-semibold">
          Your calculators
        </h2>
        <Link href="/saved" className="text-sm text-primary hover:underline">
          History and all saved
        </Link>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ slug, favorite }) => {
          const Icon = favorite ? Star : Clock;
          return (
            <li key={slug}>
              <Link
                href={lookup[slug].href}
                className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-xs transition-colors hover:border-primary/50"
              >
                <Icon
                  className={
                    favorite
                      ? "size-4 shrink-0 fill-current text-primary"
                      : "size-4 shrink-0 text-fg-muted"
                  }
                  aria-label={favorite ? "Favorite" : "Recently used"}
                />
                <span className="min-w-0 flex-1 truncate font-medium group-hover:text-primary">
                  {lookup[slug].title}
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-fg-muted group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
