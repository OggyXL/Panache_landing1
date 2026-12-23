"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { searchCalculators, type SearchDocument } from "@/lib/search";

let indexPromise: Promise<SearchDocument[]> | null = null;

/** Load the static search index once per page session. */
function loadIndex(): Promise<SearchDocument[]> {
  indexPromise ??= fetch("/search-index.json")
    .then((r) =>
      r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
    )
    .catch((error) => {
      indexPromise = null;
      throw error;
    });
  return indexPromise;
}

interface SearchBoxProps {
  size?: "md" | "lg";
  autoFocusShortcut?: boolean;
  className?: string;
}

export function SearchBox({
  size = "md",
  autoFocusShortcut = false,
  className,
}: SearchBoxProps) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<SearchDocument[] | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const results = useMemo(
    () => (index ? searchCalculators(index, query, 8) : []),
    [index, query],
  );

  function ensureIndex() {
    if (!index) loadIndex().then(setIndex, () => undefined);
  }

  // "/" focuses the search box from anywhere on the page.
  useEffect(() => {
    if (!autoFocusShortcut) return;
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        target.closest("input, textarea, select, [contenteditable]")
      )
        return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [autoFocusShortcut]);

  function go(doc: SearchDocument) {
    if (!doc.available) return;
    setOpen(false);
    setQuery("");
    router.push(doc.href);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      go(results[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  const showList = open && query.trim().length > 0;

  return (
    <div className={cn("relative w-full", className)}>
      <Search
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-muted",
          size === "lg" ? "size-5" : "size-4",
        )}
      />
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-label="Search calculators"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showList && results[active] ? `${listId}-${active}` : undefined
        }
        placeholder={
          size === "lg"
            ? "Search 200+ calculators, e.g. loan, birthday, BMI"
            : "Search calculators"
        }
        value={query}
        onFocus={() => {
          ensureIndex();
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          ensureIndex();
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        className={cn(
          "w-full rounded-xl border border-border bg-surface text-fg shadow-xs placeholder:text-fg-muted/80 focus-visible:outline-2 focus-visible:outline-offset-0",
          size === "lg"
            ? "h-14 pr-4 pl-11 text-base"
            : "h-10 pr-3 pl-9 text-sm",
        )}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-2 max-h-96 w-full overflow-auto rounded-xl border border-border bg-surface p-1 shadow-lg"
        >
          {!index && (
            <li className="px-3 py-2 text-sm text-fg-muted">Loading…</li>
          )}
          {index && results.length === 0 && (
            <li className="px-3 py-2 text-sm text-fg-muted">
              No calculators found
            </li>
          )}
          {results.map((doc, i) => (
            <li
              key={doc.slug}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              aria-disabled={!doc.available || undefined}
              onMouseEnter={() => setActive(i)}
            >
              {doc.available ? (
                <Link
                  href={doc.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm",
                    i === active && "bg-surface-muted",
                  )}
                >
                  <span className="font-medium">{doc.title}</span>
                  <span className="text-xs text-fg-muted">
                    {doc.categoryTitle}
                  </span>
                </Link>
              ) : (
                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-fg-muted",
                    i === active && "bg-surface-muted",
                  )}
                >
                  <span>{doc.title}</span>
                  <Badge>Coming soon</Badge>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
