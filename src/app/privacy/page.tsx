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
    <InfoPage title="Privacy Policy" href="/privacy" updated="23 December 2026">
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
        We use your browser&apos;s local storage to remember your light or dark
        theme preference. Future features such as calculation history,
        favourites and recently used calculators will also be stored only in
        your browser. You can remove this data at any time by clearing your
        browser&apos;s site data.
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
