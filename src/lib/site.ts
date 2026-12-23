/** Global site configuration: brand, production URL and SEO defaults. */

const PRODUCTION_URL = "https://qalviro.vercel.app";

export const siteConfig = {
  name: "Qalviro",
  shortName: "Qalviro",
  tagline: "Free Online Calculators",
  description:
    "Qalviro offers free, fast and accurate online calculators for maths, finance, age, dates, health, unit conversions and more. Every calculation runs privately in your browser.",
  /**
   * Canonical origin. Always the production domain (even on Vercel preview
   * deployments) so search engines never index preview URLs.
   * Override with NEXT_PUBLIC_SITE_URL, e.g. when a custom domain is added.
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL || PRODUCTION_URL).replace(/\/$/, ""),
  locale: "en_IN",
  keywords: [
    "online calculator",
    "free calculator",
    "age calculator",
    "percentage calculator",
    "EMI calculator",
    "GST calculator",
    "unit converter",
    "scientific calculator",
    "Qalviro",
  ],
  themeColor: "#4f46e5",
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
} as const;

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
