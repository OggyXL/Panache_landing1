"use client";

import { createLocalStore } from "./local-store";
import { isHistoryEntry, isStringList, type HistoryEntry } from "./history";

/** Everything here stays in this browser's localStorage. */
export const favoritesStore = createLocalStore<string[]>(
  "qalviro:favorites",
  [],
  isStringList,
);

export const recentStore = createLocalStore<string[]>(
  "qalviro:recent",
  [],
  isStringList,
);

export const historyStore = createLocalStore<HistoryEntry[]>(
  "qalviro:history",
  [],
  (value): value is HistoryEntry[] =>
    Array.isArray(value) && value.every(isHistoryEntry),
);
