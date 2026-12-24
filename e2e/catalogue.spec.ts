import { expect, test, type Page } from "@playwright/test";
import { gotoReady } from "./helpers";

const result = (page: Page) => page.getByRole("region", { name: "Result" });

const CATEGORIES = [
  "basic",
  "scientific",
  "age",
  "date-time",
  "finance",
  "unit-converters",
  "travel",
  "health",
  "geometry",
  "statistics",
  "percentage",
  "education",
  "business",
  "construction",
  "digital",
  "everyday",
];

/**
 * Every calculator page in the sitemap loads, hydrates and shows its form
 * without a console error. One test per category so they run in parallel.
 */
test.describe("every calculator page", () => {
  test.skip(({ isMobile }) => isMobile, "page coverage runs on desktop only");

  for (const category of CATEGORIES) {
    test(category, async ({ page, request }) => {
      const sitemap = await (await request.get("/sitemap.xml")).text();
      const paths = [
        ...sitemap.matchAll(/<loc>[^<]*?(\/[^/<]+\/[^/<]+)<\/loc>/g),
      ]
        .map((m) => m[1])
        .filter((p) => p.startsWith(`/${category}/`));
      expect(paths.length, `calculators in ${category}`).toBeGreaterThan(0);

      const problems: string[] = [];
      page.on("pageerror", (e) => problems.push(`${page.url()}: ${e}`));
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(`${page.url()}: ${m.text()}`);
      });

      for (const path of paths) {
        await gotoReady(page, path);
        await expect(page.locator("h1"), path).toHaveCount(1);
        // A form, keypad or converter rendered and hydrated.
        await expect(
          page
            .getByRole("button", {
              name: /^(Calculate( age| difference)?|Swap units|AC, all clear)$/,
            })
            .first(),
          path,
        ).toBeVisible();
      }
      expect(problems).toEqual([]);
    });
  }
});

test.describe("new input kinds", () => {
  test("text inputs: fraction arithmetic from a link", async ({ page }) => {
    await gotoReady(page, "/basic/fraction-calculator?a=1%201%2F2&b=3%2F4");
    await expect(page.getByLabel("First fraction")).toHaveValue("1 1/2");
    await expect(result(page)).toContainText("9/4");
  });

  test("date inputs: next birthday for a 29 February birthday", async ({
    page,
  }) => {
    await gotoReady(
      page,
      "/age/next-birthday-calculator?dob=2000-02-29&asOf=2026-12-24",
    );
    // 2027 is not a leap year, so the birthday is kept on 28 February:
    // 7 days left in December + 31 + 28 = 66 days.
    await expect(result(page)).toContainText("66");
  });

  test("live countdowns tick every second", async ({ page }) => {
    await gotoReady(
      page,
      "/date-time/countdown-calculator?target=2099-01-01T00%3A00",
    );
    const panel = result(page);
    await expect(panel).toContainText("second");
    const before = await panel.innerText();
    await expect
      .poll(() => panel.innerText(), { timeout: 4000 })
      .not.toBe(before);
  });

  test("tables download as CSV", async ({ page, isMobile }) => {
    test.skip(isMobile, "downloads are checked on desktop");
    await gotoReady(
      page,
      "/finance/emi-calculator?amount=500000&rate=8.5&tenure=5&unit=years",
    );
    const download = page.waitForEvent("download");
    await page
      .getByRole("button", { name: /CSV: download Yearly schedule/ })
      .click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("yearly-schedule.csv");
  });
});

test("visited calculators work offline", async ({
  page,
  context,
  isMobile,
}) => {
  test.skip(isMobile, "service worker behaviour is the same on mobile");
  await gotoReady(page, "/geometry/circle-calculator");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  // Reload once under the service worker's control so it caches the page.
  await gotoReady(page, "/geometry/circle-calculator");

  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: "Circle Calculator" }),
  ).toBeVisible();

  // Calculations need no network.
  await page.getByLabel("Radius", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(result(page)).toContainText("12.5664");

  await page.goto("/finance/fd-calculator").catch(() => undefined);
  await expect(
    page.getByRole("heading", { name: "You are offline" }),
  ).toBeVisible();
  await context.setOffline(false);
});
