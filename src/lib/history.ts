/**
 * Calculation history, favorites and shareable inputs. Pure functions only;
 * the localStorage wiring lives in lib/user-data.ts.
 */

/** A calculator's inputs as plain strings, exactly as typed. */
export type Inputs = Record<string, string>;

export interface HistoryEntry {
  id: string;
  slug: string;
  /** Calculator title at the time of saving (fallback if it is renamed). */
  title: string;
  href: string;
  inputs: Inputs;
  /** The primary result, e.g. "Monthly EMI: ₹43,391". */
  summary: string;
  createdAt: number;
  starred: boolean;
}

/** Unstarred entries beyond this are dropped, oldest first. */
export const HISTORY_LIMIT = 100;
export const RECENT_LIMIT = 12;
/** Longest query string we put in a share link. */
export const MAX_SHARE_QUERY = 6000;
/** Longest serialized inputs we keep in history. */
export const MAX_STORED_INPUTS = 20000;

const MAX_KEY = 40;
const MAX_VALUE = 20000;

/** Drop empty values so links and storage stay short. */
export function compactInputs(inputs: Inputs): Inputs {
  const out: Inputs = {};
  for (const [key, value] of Object.entries(inputs)) {
    if (value.trim() !== "") out[key] = value;
  }
  return out;
}

/** Read inputs from a query string; null when there are none. */
export function inputsFromSearch(search: string): Inputs | null {
  const params = new URLSearchParams(search);
  const out: Inputs = {};
  let found = false;
  for (const [key, value] of params) {
    if (key.length > MAX_KEY || value.length > MAX_VALUE) continue;
    out[key] = value;
    found = true;
  }
  return found ? out : null;
}

/**
 * A link that reopens the calculator with these inputs. Falls back to the
 * plain page when the inputs are too long for a URL.
 */
export function shareHref(href: string, inputs: Inputs | null | undefined) {
  if (!inputs) return href;
  const query = new URLSearchParams(compactInputs(inputs)).toString();
  return query && query.length <= MAX_SHARE_QUERY ? `${href}?${query}` : href;
}

function sameInputs(a: Inputs, b: Inputs) {
  const ak = Object.keys(a);
  return ak.length === Object.keys(b).length && ak.every((k) => a[k] === b[k]);
}

function trim(entries: HistoryEntry[]): HistoryEntry[] {
  let unstarred = 0;
  return entries.filter((e) => e.starred || ++unstarred <= HISTORY_LIMIT);
}

/**
 * Add a calculation to the front of the history. Repeating the latest
 * calculation for the same calculator only refreshes it.
 */
export function addEntry(
  entries: HistoryEntry[],
  entry: Omit<HistoryEntry, "id" | "starred"> & { starred?: boolean },
): HistoryEntry[] {
  const inputs = compactInputs(entry.inputs);
  const stored =
    JSON.stringify(inputs).length <= MAX_STORED_INPUTS ? inputs : {};
  const existing = entries.find(
    (e) => e.slug === entry.slug && sameInputs(e.inputs, stored),
  );
  const next: HistoryEntry = {
    ...entry,
    inputs: stored,
    id: existing?.id ?? `${entry.createdAt.toString(36)}-${randomId()}`,
    starred: Boolean(entry.starred || existing?.starred),
  };
  return trim([next, ...entries.filter((e) => e !== existing)]);
}

function randomId() {
  return Math.random().toString(36).slice(2, 8);
}

/** The entry with these inputs for this calculator, if saved. */
export function findEntry(
  entries: HistoryEntry[],
  slug: string,
  inputs: Inputs,
): HistoryEntry | undefined {
  const compact = compactInputs(inputs);
  return entries.find((e) => e.slug === slug && sameInputs(e.inputs, compact));
}

export function setStarred(
  entries: HistoryEntry[],
  id: string,
  starred: boolean,
): HistoryEntry[] {
  return trim(entries.map((e) => (e.id === id ? { ...e, starred } : e)));
}

export function removeEntry(entries: HistoryEntry[], id: string) {
  return entries.filter((e) => e.id !== id);
}

/** Clear history but keep starred calculations unless `everything`. */
export function clearEntries(entries: HistoryEntry[], everything = false) {
  return everything ? [] : entries.filter((e) => e.starred);
}

/** Case-insensitive search over title, result and input values. */
export function filterEntries(
  entries: HistoryEntry[],
  query: string,
  starredOnly = false,
): HistoryEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((e) => {
    if (starredOnly && !e.starred) return false;
    if (terms.length === 0) return true;
    const haystack = [e.title, e.summary, ...Object.values(e.inputs)]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}

/** Toggle a slug in a list, most recent first. */
export function toggleSlug(list: string[], slug: string): string[] {
  return list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list];
}

/** Move a slug to the front of the recently used list. */
export function pushRecent(list: string[], slug: string): string[] {
  return [slug, ...list.filter((s) => s !== slug)].slice(0, RECENT_LIMIT);
}

export function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.slug === "string" &&
    typeof e.title === "string" &&
    typeof e.href === "string" &&
    typeof e.summary === "string" &&
    typeof e.createdAt === "number" &&
    typeof e.starred === "boolean" &&
    typeof e.inputs === "object" &&
    e.inputs !== null &&
    Object.values(e.inputs).every((v) => typeof v === "string")
  );
}

export function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}
