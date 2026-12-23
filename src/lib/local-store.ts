"use client";

import { useSyncExternalStore } from "react";

/**
 * A tiny localStorage-backed store for useSyncExternalStore. Values stay on
 * the user's device. If storage is unavailable (private mode, quota), it
 * keeps working in memory for the current page.
 */
export interface LocalStore<T> {
  read: () => T;
  write: (next: T | ((prev: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
  serverSnapshot: () => T;
}

export function createLocalStore<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): LocalStore<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue = fallback;
  let memoryOnly = false;

  function read(): T {
    if (memoryOnly) return cachedValue;
    let raw: string | null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return cachedValue;
    }
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    try {
      const parsed: unknown = raw === null ? fallback : JSON.parse(raw);
      cachedValue = isValid(parsed) ? parsed : fallback;
    } catch {
      cachedValue = fallback;
    }
    return cachedValue;
  }

  function write(next: T | ((prev: T) => T)) {
    const value =
      typeof next === "function" ? (next as (prev: T) => T)(read()) : next;
    cachedValue = value;
    try {
      const raw = JSON.stringify(value);
      localStorage.setItem(key, raw);
      cachedRaw = raw;
    } catch {
      memoryOnly = true;
    }
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return { read, write, subscribe, serverSnapshot: () => fallback };
}

export function useLocalStore<T>(store: LocalStore<T>): T {
  return useSyncExternalStore(
    store.subscribe,
    store.read,
    store.serverSnapshot,
  );
}

/** Validator for arrays of objects that have the given keys. */
export function isArrayOf<T>(...keys: (keyof T & string)[]) {
  return (value: unknown): value is T[] =>
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        keys.every((k) => k in item),
    );
}
