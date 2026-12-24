"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import {
  browseCalculators,
  countByCategory,
  type SearchDocument,
} from "@/lib/search";

interface Props {
  index: SearchDocument[];
  categories: { slug: string; title: string }[];
}

export function SearchResults({ index, categories }: Props) {
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQuery = params.get("q") ?? "";
  const category = categories.some((c) => c.slug === params.get("category"))
    ? params.get("category")
    : null;

  // The box is the source of truth while typing; the URL is kept in step so
  // results can be shared. Follow the URL only when it changes from outside
  // (e.g. the header search), not when it echoes what we wrote.
  const [text, setText] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [written, setWritten] = useState<string[]>([]);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    if (!written.includes(urlQuery) && urlQuery !== text) setText(urlQuery);
  }

  function update(next: { q?: string; category?: string | null }) {
    const q = next.q ?? text;
    const c = next.category === undefined ? category : next.category;
    const query = new URLSearchParams();
    if (q.trim()) query.set("q", q);
    if (c) query.set("category", c);
    const qs = query.toString();
    setWritten((w) => [...w.slice(-20), q.trim() ? q : ""]);
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }

  const results = useMemo(
    () => browseCalculators(index, text, category),
    [index, text, category],
  );
  const counts = useMemo(() => countByCategory(index, text), [index, text]);
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const available = results.filter((r) => r.available).length;

  return (
    <div className="mt-6 flex flex-col gap-6">
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="relative"
      >
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-fg-muted"
        />
        <input
          type="search"
          aria-label="Search calculators"
          placeholder="Try loan, birthday, BMI or area"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            update({ q: e.target.value });
          }}
          className="h-12 w-full rounded-xl border border-border bg-surface pr-4 pl-12 text-base shadow-xs placeholder:text-fg-muted/80 focus-visible:outline-2 focus-visible:outline-offset-0"
        />
      </form>

      <div
        role="group"
        aria-label="Filter by category"
        className="-mx-1 flex flex-wrap gap-2"
      >
        <Chip
          active={!category}
          onClick={() => update({ category: null })}
          label="All"
          count={total}
        />
        {categories.map((c) => (
          <Chip
            key={c.slug}
            active={category === c.slug}
            onClick={() =>
              update({ category: category === c.slug ? null : c.slug })
            }
            label={c.title}
            count={counts.get(c.slug) ?? 0}
          />
        ))}
      </div>

      <p aria-live="polite" className="text-sm text-fg-muted">
        {results.length === 0
          ? "No calculators match. Try a shorter or different word."
          : `${results.length} calculator${results.length === 1 ? "" : "s"}${
              available < results.length ? `, ${available} ready to use` : ""
            }`}
      </p>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((doc) => (
          <li key={doc.slug}>
            <ResultCard doc={doc} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={count === 0 && !active}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors disabled:opacity-40",
        active
          ? "border-primary bg-primary text-primary-fg"
          : "border-border bg-surface hover:bg-surface-muted",
      )}
    >
      {label}
      <span
        className={cn(
          "text-xs tabular-nums",
          active ? "text-primary-fg/80" : "text-fg-muted",
        )}
      >
        {count}
      </span>
    </button>
  );
}

function ResultCard({ doc }: { doc: SearchDocument }) {
  const meta = (
    <p className="mt-2 text-xs text-fg-muted">{doc.categoryTitle}</p>
  );
  if (!doc.available) {
    return (
      <div className="flex h-full flex-col rounded-xl border border-dashed border-border p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-medium text-fg-muted">{doc.title}</h2>
          <Badge className="shrink-0">Coming soon</Badge>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-fg-muted">
          {doc.description}
        </p>
        {meta}
      </div>
    );
  }
  return (
    <Link
      href={doc.href}
      className="group flex h-full flex-col rounded-xl border border-border bg-surface p-4 shadow-xs transition-colors hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-medium group-hover:text-primary">{doc.title}</h2>
        <ArrowRight
          className="size-4 shrink-0 text-fg-muted group-hover:text-primary"
          aria-hidden="true"
        />
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-fg-muted">
        {doc.description}
      </p>
      {meta}
    </Link>
  );
}
