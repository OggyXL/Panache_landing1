import { describe, expect, it } from "vitest";
import {
  browseCalculators,
  countByCategory,
  searchCalculators,
} from "@/lib/search";
import { toSlug } from "./catalogue";
import { categories } from "./categories";
import { calculatorForms } from "./forms";
import {
  allCalculators,
  getCalculator,
  getRelated,
  implementedCalculators,
} from "./registry";
import { buildSearchIndex } from "./search-index";

describe("calculator registry", () => {
  it("has globally unique slugs (one canonical URL per calculator)", () => {
    const slugs = allCalculators.map((c) => c.slug);
    const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i);
    expect(dupes).toEqual([]);
  });

  it("puts every calculator in a known category", () => {
    const known = new Set(categories.map((c) => c.slug));
    for (const c of allCalculators)
      expect(known.has(c.category), c.slug).toBe(true);
  });

  it("gives every category at least one calculator", () => {
    for (const cat of categories) {
      expect(
        allCalculators.some((c) => c.category === cat.slug),
        cat.slug,
      ).toBe(true);
    }
  });

  it("registers a form for every implemented calculator", () => {
    for (const c of implementedCalculators)
      expect(calculatorForms[c.slug], c.slug).toBeDefined();
  });

  it("only references existing calculators as related", () => {
    const known = new Set(allCalculators.map((c) => c.slug));
    for (const c of implementedCalculators) {
      for (const slug of c.related)
        expect(known.has(slug), `${c.slug} -> ${slug}`).toBe(true);
      expect(getRelated(c).every((r) => r.slug !== c.slug)).toBe(true);
    }
  });

  it("has complete SEO content for implemented calculators", () => {
    for (const c of implementedCalculators) {
      // Google shows about 60 characters; the " | Qalviro" suffix may be cut.
      expect(c.seo.title.length, c.slug).toBeLessThanOrEqual(60);
      expect(c.seo.metaDescription.length, c.slug).toBeGreaterThan(70);
      expect(c.seo.metaDescription.length, c.slug).toBeLessThanOrEqual(160);
      expect(c.content.formulas.length).toBeGreaterThan(0);
      expect(c.content.faq.length).toBeGreaterThan(0);
    }
  });

  it("looks up calculators only under their own category", () => {
    expect(getCalculator("age", "age-calculator")?.title).toBe(
      "Age Calculator",
    );
    expect(getCalculator("finance", "age-calculator")).toBeUndefined();
    expect(getCalculator("finance", "currency-converter")).toBeUndefined(); // planned, no page yet
  });

  it("builds readable slugs", () => {
    expect(toSlug("Age in Days")).toBe("age-in-days-calculator");
    expect(toSlug("Ohm's Law Calculator")).toBe("ohms-law-calculator");
    expect(toSlug("Length Converter")).toBe("length-converter");
  });
});

describe("search over the real catalogue", () => {
  const index = buildSearchIndex();
  const titles = (q: string) =>
    searchCalculators(index, q, 20).map((d) => d.title);

  it("finds loan calculators for 'loan'", () => {
    expect(titles("loan")).toEqual(
      expect.arrayContaining([
        "EMI Calculator",
        "Home Loan Calculator",
        "Car Loan Calculator",
        "Personal Loan Calculator",
        "Loan Eligibility Calculator",
      ]),
    );
  });

  it("finds birthday calculators for 'birthday'", () => {
    expect(titles("birthday")).toEqual(
      expect.arrayContaining([
        "Age Calculator",
        "Birthday Calculator",
        "Next Birthday Calculator",
        "Age Difference Calculator",
      ]),
    );
  });

  it("ranks an exact name first", () => {
    expect(titles("age calculator")[0]).toBe("Age Calculator");
    expect(titles("BMI")[0]).toBe("BMI Calculator");
  });

  it("matches partial names and category names", () => {
    expect(titles("percen")).toContain("Percentage Calculator");
    expect(titles("construction")).toContain("Brick Calculator");
  });

  it("returns nothing for empty or nonsense queries", () => {
    expect(titles("")).toEqual([]);
    expect(titles("zzqxv")).toEqual([]);
  });
});

describe("search ranking", () => {
  it("lists usable calculators before planned ones", () => {
    const results = searchCalculators(buildSearchIndex(), "birthday");
    expect(results[0].available).toBe(true);
    expect(results.slice(0, 4).map((r) => r.title)).toContain("Age Calculator");
    // Once a planned result appears, no usable one may follow it.
    const firstPlanned = results.findIndex((r) => !r.available);
    if (firstPlanned >= 0)
      expect(results.slice(firstPlanned).every((r) => !r.available)).toBe(true);
  });
});

describe("search page browsing", () => {
  const index = buildSearchIndex();

  it("lists a whole category when there is no query", () => {
    const geometry = browseCalculators(index, "", "geometry");
    expect(geometry.length).toBeGreaterThan(10);
    expect(geometry.every((d) => d.category === "geometry")).toBe(true);
    expect(browseCalculators(index, "")).toHaveLength(index.length);
  });

  it("filters matches by category and counts them per category", () => {
    const all = browseCalculators(index, "area");
    const counts = countByCategory(index, "area");
    const inGeometry = browseCalculators(index, "area", "geometry");
    expect(inGeometry.length).toBe(counts.get("geometry"));
    expect(inGeometry.length).toBeLessThan(all.length);
    expect([...counts.values()].reduce((a, b) => a + b, 0)).toBe(all.length);
  });
});

describe("homepage", () => {
  it("only features calculators that exist", async () => {
    const { POPULAR_SLUGS, popularCalculators } = await import("./popular");
    expect(popularCalculators().every(Boolean)).toBe(true);
    expect(new Set(POPULAR_SLUGS).size).toBe(POPULAR_SLUGS.length);
  });
});

describe("catalogue", () => {
  it("matches every implemented calculator to its catalogue entry", async () => {
    // A slug typo would leave a duplicate "Coming soon" card behind.
    const { plannedCalculators } = await import("./catalogue");
    const planned = new Map(plannedCalculators.map((p) => [p.slug, p]));
    for (const c of implementedCalculators) {
      expect(planned.has(c.slug), c.slug).toBe(true);
      expect(planned.get(c.slug)?.category, c.slug).toBe(c.category);
    }
  });
});
