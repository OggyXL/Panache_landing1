import Link from "next/link";
import { allCalculators } from "@/calculators/registry";
import { categories } from "@/calculators/categories";
import { InfoPage } from "@/components/info-page";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: `About ${siteConfig.name}`,
  description: `${siteConfig.name} is a free collection of accurate, private online calculators for maths, finance, dates, health, conversions and more.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <InfoPage title={`About ${siteConfig.name}`} href="/about">
      <p>
        {siteConfig.name} is a free collection of online calculators for
        everyday questions, from your exact age and percentage changes to loan
        EMIs, GST, unit conversions and health estimates. We are building a
        library of more than {Math.floor(allCalculators.length / 10) * 10}{" "}
        calculators across {categories.length} categories.
      </p>

      <h2>Our principles</h2>
      <ul>
        <li>
          <strong>Accurate:</strong> every formula is written as a separate,
          tested function, with checks for zero, negative, decimal, very large
          and boundary inputs.
        </li>
        <li>
          <strong>Transparent:</strong> each calculator explains its formula
          and, where possible, shows the steps behind the result.
        </li>
        <li>
          <strong>Private:</strong> calculations run in your browser. Your
          inputs are not sent to our servers.
        </li>
        <li>
          <strong>Free and simple:</strong> no sign-up, works on mobile, tablet
          and desktop, with keyboard support and a dark mode.
        </li>
      </ul>

      <h2>Important note</h2>
      <p>
        Results are estimates intended to help you plan and learn. They are not
        financial, tax, legal or medical advice. For important decisions,
        confirm figures with a qualified professional. See our{" "}
        <Link href="/terms">Terms of Use</Link> for details.
      </p>
    </InfoPage>
  );
}
