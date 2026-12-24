import { describe, expect, it } from "vitest";
import {
  addEntry,
  clearEntries,
  filterEntries,
  findEntry,
  HISTORY_LIMIT,
  inputsFromSearch,
  isHistoryEntry,
  MAX_SHARE_QUERY,
  pushRecent,
  removeEntry,
  setStarred,
  shareHref,
  toggleSlug,
  type HistoryEntry,
} from "./history";

const base = {
  slug: "bmi-calculator",
  title: "BMI Calculator",
  href: "/health/bmi-calculator",
  summary: "BMI: 22.9",
};

function add(entries: HistoryEntry[], inputs: Record<string, string>, t = 1) {
  return addEntry(entries, { ...base, inputs, createdAt: t });
}

describe("share links", () => {
  it("encodes non-empty inputs into the query string", () => {
    expect(shareHref("/a", { x: "1,000", y: "", mode: "cm" })).toBe(
      "/a?x=1%2C000&mode=cm",
    );
    expect(shareHref("/a", {})).toBe("/a");
    expect(shareHref("/a", null)).toBe("/a");
  });

  it("drops inputs that would make the URL too long", () => {
    expect(shareHref("/a", { data: "9".repeat(MAX_SHARE_QUERY) })).toBe("/a");
  });

  it("round-trips through the query string", () => {
    const inputs = { data: "1, 2\n3", label: "a&b=c" };
    const href = shareHref("/s", inputs);
    expect(inputsFromSearch(href.slice(href.indexOf("?")))).toEqual(inputs);
    expect(inputsFromSearch("")).toBeNull();
    expect(inputsFromSearch(`?${"k".repeat(41)}=1`)).toBeNull();
  });
});

describe("history", () => {
  it("adds newest first and de-duplicates identical calculations", () => {
    let h = add([], { w: "70" }, 1);
    h = add(h, { w: "80" }, 2);
    h = add(h, { w: "70", blank: "" }, 3);
    expect(h.map((e) => e.inputs.w)).toEqual(["70", "80"]);
    expect(h[0].createdAt).toBe(3);
  });

  it("keeps the star when a starred calculation is repeated", () => {
    let h = add([], { w: "70" });
    h = setStarred(h, h[0].id, true);
    h = add(h, { w: "70" }, 5);
    expect(h).toHaveLength(1);
    expect(h[0].starred).toBe(true);
    expect(findEntry(h, base.slug, { w: "70" })?.id).toBe(h[0].id);
  });

  it("caps unstarred entries but never drops starred ones", () => {
    let h = add([], { w: "0" });
    h = setStarred(h, h[0].id, true);
    for (let i = 1; i <= HISTORY_LIMIT + 5; i++) h = add(h, { w: `${i}` }, i);
    expect(h.filter((e) => !e.starred)).toHaveLength(HISTORY_LIMIT);
    expect(h.some((e) => e.inputs.w === "0")).toBe(true);
  });

  it("removes, clears and filters", () => {
    let h = add([], { w: "70" });
    h = add(h, { w: "90" });
    h = setStarred(h, h[0].id, true);
    expect(filterEntries(h, "90")).toHaveLength(1);
    expect(filterEntries(h, "bmi 70")).toHaveLength(1);
    expect(filterEntries(h, "", true)).toHaveLength(1);
    expect(clearEntries(h)).toHaveLength(1);
    expect(clearEntries(h, true)).toHaveLength(0);
    expect(removeEntry(h, h[0].id)).toHaveLength(1);
  });

  it("validates stored entries", () => {
    const [entry] = add([], { w: "70" });
    expect(isHistoryEntry(entry)).toBe(true);
    expect(isHistoryEntry({ ...entry, inputs: { w: 70 } })).toBe(false);
    expect(isHistoryEntry(null)).toBe(false);
  });
});

describe("favorites and recent", () => {
  it("toggles favorites", () => {
    expect(toggleSlug(["a"], "b")).toEqual(["b", "a"]);
    expect(toggleSlug(["a", "b"], "a")).toEqual(["b"]);
  });

  it("keeps recent calculators unique and short", () => {
    let r: string[] = [];
    for (let i = 0; i < 20; i++) r = pushRecent(r, `c${i % 15}`);
    expect(r[0]).toBe("c4");
    expect(new Set(r).size).toBe(r.length);
    expect(r).toHaveLength(12);
  });
});
