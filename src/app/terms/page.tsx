import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: `Terms for using ${siteConfig.name}'s free online calculators, including the limits of calculator results.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Use" href="/terms" updated="23 December 2026">
      <p>
        By using {siteConfig.name}, you agree to these terms. If you do not
        agree, please do not use the website.
      </p>

      <h2>Use of the calculators</h2>
      <p>
        The calculators are provided free of charge for personal and
        informational use. You may share links to any page and share results you
        have calculated.
      </p>

      <h2>Results are estimates</h2>
      <p>
        We work hard to keep every formula correct and tested, but results are
        estimates. They may depend on assumptions, rounding and rules that
        change over time, such as tax rates or interest rates. Results are{" "}
        <strong>not</strong> financial, tax, legal or medical advice. Always
        verify important figures with an appropriate professional or official
        source before relying on them.
      </p>

      <h2>No warranty</h2>
      <p>
        The website is provided &quot;as is&quot; without warranties of any
        kind, including accuracy, availability or fitness for a particular
        purpose.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by law, {siteConfig.name} is not liable for any
        loss or damage arising from the use of, or reliance on, the website or
        its results.
      </p>

      <h2>Privacy</h2>
      <p>
        See our <Link href="/privacy">Privacy Policy</Link> for how information
        is handled.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms from time to time. Continued use of the
        website after changes means you accept the updated terms.
      </p>
    </InfoPage>
  );
}
