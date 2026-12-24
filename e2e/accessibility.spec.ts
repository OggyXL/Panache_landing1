import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { gotoReady } from "./helpers";

/**
 * Automated WCAG 2.2 AA checks (axe-core) on every kind of page, in both
 * themes and with results showing. Automated checks catch roughly a third of
 * issues; keyboard and screen-reader flows are covered by the other specs.
 */
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(TAGS)
    .analyze();
  const summary = violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help}\n` +
      v.nodes
        .map((n) => `    ${n.target.join(" ")}\n      ${n.failureSummary}`)
        .join("\n"),
  );
  expect(summary, summary.join("\n\n")).toEqual([]);
}

const PAGES: [name: string, url: string][] = [
  ["home", "/"],
  ["category", "/finance"],
  ["finance result", "/finance/emi-calculator?amount=500000&rate=8.5&tenure=5"],
  ["tax result", "/finance/income-tax-calculator?salary=1500000"],
  ["health result", "/health/bmi-calculator?kg=70&cm=175"],
  ["formula select", "/geometry/area-calculator"],
  [
    "statistics result",
    "/statistics/quartile-calculator?data=1,2,3,4,5,6,7,8,9,100",
  ],
  ["gpa rows", "/education/gpa-calculator"],
  ["keypad", "/basic/standard-calculator"],
  ["scientific keypad", "/scientific/scientific-calculator"],
  ["converter", "/unit-converters/temperature-converter?value=100&from=c&to=f"],
  ["date", "/age/age-calculator?birth=1990-05-15&asOf=2026-12-23"],
  ["text input result", "/basic/fraction-calculator?a=1%201%2F2&b=3%2F4"],
  ["matrix table", "/scientific/matrix-calculator?op=inverse&a=4%207%0A2%206"],
  ["date and time inputs", "/date-time/time-zone-converter"],
  [
    "live countdown",
    "/date-time/countdown-calculator?target=2099-01-01T00%3A00",
  ],
  ["finance rules", "/finance/tds-calculator"],
  ["search", "/search?q=loan"],
  ["saved (empty)", "/saved"],
  ["privacy", "/privacy"],
  ["404", "/does-not-exist"],
];

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    });

    for (const [name, url] of PAGES) {
      test(name, async ({ page }) => {
        await gotoReady(page, url);
        await audit(page);
      });
    }

    test("saved page with history and favorites", async ({ page }) => {
      await gotoReady(page, "/geometry/pythagorean-theorem-calculator?a=3&b=4");
      await expect(page.getByRole("region", { name: "Result" })).toContainText(
        "5 units",
      );
      await page.getByRole("button", { name: /^Favorite/ }).click();
      await gotoReady(page, "/saved");
      await expect(page.getByText("Hypotenuse c: 5 units")).toBeVisible();
      await audit(page);
    });

    test("form errors and open dialogs", async ({ page, isMobile }) => {
      await gotoReady(page, "/finance/emi-calculator");
      await page.getByRole("button", { name: "Calculate" }).click();
      await expect(page.getByText("Loan amount is required")).toBeVisible();
      await audit(page);

      if (!isMobile) {
        await page.locator("body").press("?");
        await expect(page.getByRole("dialog")).toBeVisible();
        await audit(page);
      }
    });
  });
}
