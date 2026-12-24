import { beforeEach, describe, expect, it, vi } from "vitest";
import { createLocalStore, isArrayOf } from "./local-store";

/** Minimal browser stand-ins: the tests run in Node. */
function fakeBrowser({ failWrites = false } = {}) {
  const data = new Map<string, string>();
  const listeners = new Set<(e: { key: string }) => void>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (failWrites) throw new Error("QuotaExceededError");
      data.set(k, v);
    },
  });
  vi.stubGlobal("window", {
    addEventListener: (_: string, l: (e: { key: string }) => void) =>
      listeners.add(l),
    removeEventListener: (_: string, l: (e: { key: string }) => void) =>
      listeners.delete(l),
  });
  return {
    data,
    /** Simulate another tab changing a key. */
    otherTab: (key: string, value: string) => {
      data.set(key, value);
      listeners.forEach((l) => l({ key }));
    },
  };
}

const isNumbers = (v: unknown): v is number[] =>
  Array.isArray(v) && v.every((n) => typeof n === "number");

describe("createLocalStore", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("reads, writes and returns a stable snapshot", () => {
    const browser = fakeBrowser();
    const store = createLocalStore("k", [] as number[], isNumbers);
    expect(store.read()).toEqual([]);
    store.write([1]);
    store.write((prev) => [...prev, 2]);
    expect(browser.data.get("k")).toBe("[1,2]");
    expect(store.read()).toBe(store.read()); // same object: no re-render loops
    expect(store.serverSnapshot()).toEqual([]);
  });

  it("falls back on corrupt or invalid stored data", () => {
    const browser = fakeBrowser();
    browser.data.set("k", "{not json");
    const store = createLocalStore("k", [0], isNumbers);
    expect(store.read()).toEqual([0]);
    browser.data.set("k", '["a"]');
    expect(store.read()).toEqual([0]);
  });

  it("notifies subscribers, including for changes from other tabs", () => {
    const browser = fakeBrowser();
    const store = createLocalStore("k", [] as number[], isNumbers);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.write([1]);
    browser.otherTab("k", "[5]");
    browser.otherTab("other-key", "[]");
    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.read()).toEqual([5]);
    unsubscribe();
    store.write([2]);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("keeps working in memory when storage refuses writes", () => {
    fakeBrowser({ failWrites: true });
    const store = createLocalStore("k", [] as number[], isNumbers);
    store.write([7]);
    expect(store.read()).toEqual([7]);
  });
});

describe("isArrayOf", () => {
  it("checks that every item has the keys", () => {
    const valid = isArrayOf<{ id: string; n: number }>("id", "n");
    expect(valid([{ id: "a", n: 1 }])).toBe(true);
    expect(valid([{ id: "a" }])).toBe(false);
    expect(valid([null])).toBe(false);
    expect(valid("x")).toBe(false);
  });
});
