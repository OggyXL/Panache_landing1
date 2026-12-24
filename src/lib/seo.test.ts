import { describe, expect, it } from "vitest";
import { pageMetadata } from "./seo";
import { absoluteUrl, siteConfig } from "./site";

describe("pageMetadata", () => {
  it("sets canonical, Open Graph and Twitter together", () => {
    const meta = pageMetadata({
      title: "EMI Calculator",
      description: "Monthly EMI.",
      path: "/finance/emi-calculator",
    });
    expect(meta.alternates?.canonical).toBe("/finance/emi-calculator");
    expect(meta.openGraph).toMatchObject({
      url: "/finance/emi-calculator",
      title: "EMI Calculator",
      siteName: siteConfig.name,
    });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    expect(meta.robots).toBeUndefined();
  });

  it("marks personal pages noindex but still followable", () => {
    const meta = pageMetadata({
      title: "Saved",
      description: "Saved.",
      path: "/saved",
      noindex: true,
    });
    expect(meta.robots).toEqual({ index: false, follow: true });
  });

  it("builds absolute URLs on the production origin", () => {
    expect(absoluteUrl("/about")).toBe(`${siteConfig.url}/about`);
    expect(siteConfig.url).toMatch(/^https:\/\/[^/]+$/);
  });
});
