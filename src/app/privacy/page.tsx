import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${siteConfig.name} handles your data: calculations run in your browser and your inputs are not sent to our servers.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy" href="/privacy" updated="24 December 2026">
      <p>
        This policy explains what information {siteConfig.name} (
        {siteConfig.url.replace(/^https?:\/\//, "")}) handles when you use the
        website.
      </p>

      <h2>Calculations stay on your device</h2>
      <p>
        All calculators run in your web browser. The numbers, dates and other
        values you enter are processed on your device and are not sent to or
        stored on our servers.
      </p>

      <h2>Information stored in your browser</h2>
      <p>
        Some features keep information in your browser&apos;s local storage, on
        your device only:
      </p>
      <ul>
        <li>your light or dark theme preference;</li>
        <li>your favorite and recently used calculators (their names only);</li>
        <li>
          your calculation history, so you can search and reopen earlier
          results. Financial and health calculations are not added to history
          automatically; they are kept only when you press Save;
        </li>
        <li>recent conversions and keypad calculations;</li>
        <li>
          copies of the pages you have visited, kept by the site&apos;s service
          worker so that calculators also work offline. They contain only the
          public page, never the values you enter.
        </li>
      </ul>
      <p>
        You can delete history entries one by one or all at once on the{" "}
        <Link href="/saved">Your calculators</Link> page, or remove everything
        by clearing your browser&apos;s site data.
      </p>

      <h2>Share links</h2>
      <p>
        When you press Share or Copy link, the values you entered are placed in
        the link so that whoever opens it sees the same calculation. Only share
        links containing personal figures with people you trust.
      </p>

      <h2>Hosting</h2>
      <p>
        The website is hosted on Vercel. Like most hosting providers, Vercel may
        process technical information such as your IP address, browser type and
        the pages requested, in order to deliver the website and keep it secure.
      </p>

      <h2>Cookies, analytics and advertising</h2>
      <p>
        {siteConfig.name} does not currently use advertising, analytics or
        tracking cookies, and does not require an account. If this changes, we
        will update this policy before doing so.
      </p>

      <h2>Children</h2>
      <p>
        The website does not knowingly collect personal information from anyone,
        including children.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy as the website changes. The date at the top
        shows when it was last revised.
      </p>
    </InfoPage>
  );
}
