import { describe, expect, it } from "vitest";
import { searchCalculators } from "@/lib/search";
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
      expect(c.seo.title.length, c.slug).toBeLessThanOrEqual(65);
      expect(c.seo.metaDescription.length, c.slug).toBeGreaterThan(70);
      expect(c.seo.metaDescription.length, c.slug).toBeLessThanOrEqual(170);
      expect(c.content.formulas.length).toBeGreaterThan(0);
      expect(c.content.faq.length).toBeGreaterThan(0);
    }
  });

  it("looks up calculators only under their own category", () => {
    expect(getCalculator("age", "age-calculator")?.title).toBe(
      "Age Calculator",
    );
    expect(getCalculator("finance", "age-calculator")).toBeUndefined();
    expect(getCalculator("finance", "ppf-calculator")).toBeUndefined(); // planned, no page yet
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
    expect(results[0].title).toBe("Age Calculator");
    const firstPlanned = results.findIndex((r) => !r.available);
    expect(results.slice(firstPlanned).every((r) => !r.available)).toBe(true);
  });
});
