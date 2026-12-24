"use client";

import {
  ArrowRight,
  Clock,
  History,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { CalculatorLookup } from "@/calculators/lookup";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  clearEntries,
  filterEntries,
  removeEntry,
  setStarred,
  shareHref,
  toggleSlug,
  type HistoryEntry,
} from "@/lib/history";
import { useLocalStore } from "@/lib/local-store";
import { favoritesStore, historyStore, recentStore } from "@/lib/user-data";

const noop = () => () => {};
/** False during prerender and hydration, true afterwards. */
function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function SavedCalculators({ lookup }: { lookup: CalculatorLookup }) {
  const mounted = useMounted();
  const favorites = useLocalStore(favoritesStore).filter((s) => lookup[s]);
  const recent = useLocalStore(recentStore).filter((s) => lookup[s]);

  if (!mounted) {
    return (
      <p className="mt-8 text-sm text-fg-muted" aria-busy="true">
        Loading your calculators…
      </p>
    );
  }

  return (
    <div className="mt-8 flex flex-col gap-12">
      <Section
        id="favorites"
        icon={Star}
        title="Favorites"
        empty="Press the Favorite button on any calculator (or the F key) to pin it here."
        action={null}
      >
        {favorites.length > 0 && (
          <CalculatorGrid
            slugs={favorites}
            lookup={lookup}
            onRemove={(slug) =>
              favoritesStore.write((prev) => toggleSlug(prev, slug))
            }
            removeLabel="Remove from favorites"
          />
        )}
      </Section>

      <Section
        id="recent"
        icon={Clock}
        title="Recently used"
        empty="Calculators you open will appear here."
        action={
          recent.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => recentStore.write([])}
            >
              Clear
            </Button>
          )
        }
      >
        {recent.length > 0 && <CalculatorGrid slugs={recent} lookup={lookup} />}
      </Section>

      <HistorySection lookup={lookup} />
    </div>
  );
}

function Section({
  id,
  icon: Icon,
  title,
  empty,
  action,
  children,
}: {
  id: string;
  icon: typeof Star;
  title: string;
  empty: string;
  action: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <div className="flex items-center justify-between gap-3">
        <h2
          id={`${id}-heading`}
          className="flex items-center gap-2 text-xl font-semibold"
        >
          <Icon className="size-5 text-primary" aria-hidden="true" />
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-4">
        {children || <p className="text-sm text-fg-muted">{empty}</p>}
      </div>
    </section>
  );
}

function CalculatorGrid({
  slugs,
  lookup,
  onRemove,
  removeLabel,
}: {
  slugs: string[];
  lookup: CalculatorLookup;
  onRemove?: (slug: string) => void;
  removeLabel?: string;
}) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {slugs.map((slug) => {
        const calc = lookup[slug];
        return (
          <li
            key={slug}
            className="flex items-center gap-1 rounded-xl border border-border bg-surface shadow-xs transition-colors hover:border-primary/50"
          >
            <Link
              href={calc.href}
              className="group flex min-w-0 flex-1 items-center justify-between gap-2 p-4"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium group-hover:text-primary">
                  {calc.title}
                </span>
                <span className="text-xs text-fg-muted">{calc.category}</span>
              </span>
              <ArrowRight
                className="size-4 shrink-0 text-fg-muted group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
            {onRemove && (
              <button
                type="button"
                aria-label={`${removeLabel}: ${calc.title}`}
                title={removeLabel}
                onClick={() => onRemove(slug)}
                className="mr-2 inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-muted hover:text-fg"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function HistorySection({ lookup }: { lookup: CalculatorLookup }) {
  const history = useLocalStore(historyStore);
  const [query, setQuery] = useState("");
  const [starredOnly, setStarredOnly] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const confirmTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(confirmTimer.current), []);

  const shown = useMemo(
    () => filterEntries(history, query, starredOnly),
    [history, query, starredOnly],
  );
  const starredCount = history.filter((e) => e.starred).length;

  function clear() {
    if (!confirming) {
      setConfirming(true);
      confirmTimer.current = setTimeout(() => setConfirming(false), 4000);
      return;
    }
    clearTimeout(confirmTimer.current);
    setConfirming(false);
    historyStore.write((prev) => clearEntries(prev, true));
  }

  return (
    <section aria-labelledby="history-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="history-heading"
          className="flex items-center gap-2 text-xl font-semibold"
        >
          <History className="size-5 text-primary" aria-hidden="true" />
          Calculation history
        </h2>
        {history.length > 0 && (
          <div className="flex gap-2">
            {history.length > starredCount && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => historyStore.write((prev) => clearEntries(prev))}
                title="Delete everything except saved (starred) calculations"
              >
                Clear unsaved
              </Button>
            )}
            <Button
              variant={confirming ? "primary" : "secondary"}
              size="sm"
              onClick={clear}
              className={cn(confirming && "bg-danger hover:bg-danger")}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              {confirming ? "Press again to delete all" : "Clear all"}
            </Button>
          </div>
        )}
      </div>
      <p className="mt-1 text-sm text-fg-muted">
        Results are recorded automatically, except finance and health
        calculations, which are kept only when you press Save.
      </p>

      {history.length === 0 ? (
        <p className="mt-4 text-sm text-fg-muted">
          No calculations yet. Your results will appear here so you can reopen
          them later.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
              />
              <input
                type="search"
                aria-label="Search history"
                placeholder="Search history, e.g. BMI or 5000"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-sm shadow-xs focus-visible:outline-2 focus-visible:outline-offset-0"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={starredOnly}
                onChange={(e) => setStarredOnly(e.target.checked)}
                className="size-4 accent-primary"
              />
              Saved only ({starredCount})
            </label>
          </div>

          <p aria-live="polite" className="sr-only">
            {shown.length} of {history.length} calculations shown
          </p>
          {shown.length === 0 ? (
            <p className="mt-4 text-sm text-fg-muted">
              Nothing in your history matches.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
              {shown.map((entry) => (
                <HistoryRow
                  key={entry.id}
                  entry={entry}
                  title={lookup[entry.slug]?.title ?? entry.title}
                  href={lookup[entry.slug]?.href ?? entry.href}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function HistoryRow({
  entry,
  title,
  href,
}: {
  entry: HistoryEntry;
  title: string;
  href: string;
}) {
  return (
    <li className="flex items-center gap-2 p-3 sm:p-4">
      <Link
        href={shareHref(href, entry.inputs)}
        className="group min-w-0 flex-1"
        title="Reopen this calculation"
      >
        <span className="block font-medium group-hover:text-primary">
          {title}
        </span>
        <span className="block truncate text-sm text-fg tabular-nums">
          {entry.summary}
        </span>
        <span className="text-xs text-fg-muted">
          {dateFormat.format(entry.createdAt)}
        </span>
      </Link>
      <button
        type="button"
        aria-pressed={entry.starred}
        aria-label={`${entry.starred ? "Unsave" : "Save"} ${title}: ${entry.summary}`}
        title={entry.starred ? "Saved" : "Save"}
        onClick={() =>
          historyStore.write((prev) =>
            setStarred(prev, entry.id, !entry.starred),
          )
        }
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-muted hover:text-fg"
      >
        <Star
          className={cn("size-4", entry.starred && "fill-current text-primary")}
          aria-hidden="true"
        />
      </button>
      <button
        type="button"
        aria-label={`Delete ${title}: ${entry.summary}`}
        title="Delete"
        onClick={() =>
          historyStore.write((prev) => removeEntry(prev, entry.id))
        }
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-muted hover:text-danger"
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </button>
    </li>
  );
}
