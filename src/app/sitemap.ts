import type { MetadataRoute } from "next";
import { categories, categoryHref } from "@/calculators/categories";
import { calculatorHref, implementedCalculators } from "@/calculators/registry";
import { infoPages } from "@/lib/pages";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    ...categories.map((c) => ({
      url: absoluteUrl(categoryHref(c.slug)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    // Planned calculators have no page yet, so only implemented ones are listed.
    ...implementedCalculators.map((c) => ({
      url: absoluteUrl(calculatorHref(c)),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...infoPages.map((p) => ({
      url: absoluteUrl(p.href),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
