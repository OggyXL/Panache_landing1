import { expect, test, type Page } from "@playwright/test";
import { gotoReady } from "./helpers";

const result = (page: Page) => page.getByRole("region", { name: "Result" });
const fill = (page: Page, label: string, value: string) =>
  page.getByLabel(label, { exact: true }).fill(value);
const calc = (page: Page) =>
  page.getByRole("button", { name: "Calculate" }).click();
const history = (page: Page) =>
  page.getByRole("region", { name: "Calculation history" });

test.describe("share links reopen calculations", () => {
  test("a finance link fills the form and calculates", async ({ page }) => {
    await gotoReady(
      page,
      "/finance/emi-calculator?amount=500000&rate=8.5&tenure=5&unit=years",
    );
    await expect(page.getByLabel("Loan amount")).toHaveValue("500000");
    await expect(result(page)).toContainText("₹10,258");
  });

  test("a formula link restores the selected mode", async ({ page }) => {
    await gotoReady(
      page,
      "/geometry/pythagorean-theorem-calculator?mode=leg&c=13&a=5",
    );
    await expect(page.getByLabel("Hypotenuse c")).toHaveValue("13");
    await expect(result(page)).toContainText("12 units");
  });

  test("converter and GPA links restore their fields", async ({ page }) => {
    await gotoReady(
      page,
      "/unit-converters/length-converter?value=5&from=km&to=m",
    );
    await expect(page.locator("output")).toContainText("5,000");

    const rows = JSON.stringify([
      ["Maths", "A+", "4"],
      ["Physics", "B", "3"],
    ]);
    await gotoReady(
      page,
      `/education/gpa-calculator?rows=${encodeURIComponent(rows)}&scale=10-point&mode=letter`,
    );
    await expect(page.getByLabel("Course 1 name")).toHaveValue("Maths");
    await expect(result(page)).toContainText("GPA");
  });

  test("unknown query parameters are ignored", async ({ page }) => {
    await gotoReady(page, "/health/bmi-calculator?utm_source=newsletter");
    await expect(result(page)).toContainText("Fill in the fields");
  });

  test("Share copies a link with the inputs", async ({
    page,
    context,
    isMobile,
  }) => {
    test.skip(isMobile, "phones open the native share sheet instead");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await gotoReady(page, "/geometry/pythagorean-theorem-calculator");
    await fill(page, "Leg a", "6");
    await fill(page, "Leg b", "8");
    await calc(page);
    await result(page).getByRole("button", { name: "Share" }).click();
    await expect(result(page)).toContainText("Link copied");
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toMatch(/pythagorean-theorem-calculator\?mode=hyp&a=6&b=8$/);
  });
});

test.describe("history and favorites", () => {
  test("calculations are recorded, searchable and reopenable", async ({
    page,
  }) => {
    await gotoReady(page, "/geometry/pythagorean-theorem-calculator");
    for (const [a, b] of [
      ["3", "4"],
      ["5", "12"],
    ]) {
      await fill(page, "Leg a", a);
      await fill(page, "Leg b", b);
      await calc(page);
      await expect(result(page)).toContainText("Hypotenuse c");
    }

    await gotoReady(page, "/saved");
    await expect(history(page).getByRole("listitem")).toHaveCount(2);
    await history(page).getByLabel("Search history").fill("13");
    await expect(history(page).getByRole("listitem")).toHaveCount(1);

    await history(page)
      .getByRole("link", { name: /Pythagorean/ })
      .click();
    await expect(page).toHaveURL(/a=5&b=12/);
    await expect(result(page)).toContainText("13 units");

    await gotoReady(page, "/saved");
    await history(page)
      .getByRole("button", { name: /^Delete Pythagorean.*13 units/ })
      .click();
    await expect(history(page).getByRole("listitem")).toHaveCount(1);
    await history(page).getByRole("button", { name: "Clear all" }).click();
    await history(page)
      .getByRole("button", { name: "Press again to delete all" })
      .click();
    await expect(history(page)).toContainText("No calculations yet");
  });

  test("health results are kept only when saved", async ({ page }) => {
    await gotoReady(page, "/health/bmi-calculator");
    await fill(page, "Weight", "70");
    await fill(page, "Height", "175");
    await calc(page);
    await expect(result(page)).toContainText(
      "not saved to your history unless you press Save",
    );
    await gotoReady(page, "/saved");
    await expect(history(page)).toContainText("No calculations yet");

    await gotoReady(page, "/health/bmi-calculator");
    await fill(page, "Weight", "70");
    await fill(page, "Height", "175");
    await calc(page);
    await result(page).getByRole("button", { name: "Save" }).click();
    await expect(
      result(page).getByRole("button", { name: "Saved" }),
    ).toHaveAttribute("aria-pressed", "true");

    await gotoReady(page, "/saved");
    await expect(history(page).getByRole("listitem")).toHaveCount(1);
    await expect(history(page)).toContainText("Your BMI: 22.9");
  });

  test("favorites and recent calculators", async ({ page }) => {
    await gotoReady(page, "/finance/gst-calculator");
    await page.getByRole("button", { name: /Favorite GST Calculator/ }).click();
    await expect(
      page.getByRole("button", { name: /Favorited GST Calculator/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await gotoReady(page, "/age/age-calculator");

    await gotoReady(page, "/");
    const yours = page.getByRole("region", { name: "Your calculators" });
    await expect(yours.getByRole("link", { name: /GST/ })).toBeVisible();
    await expect(
      yours.getByRole("link", { name: /Age Calculator/ }),
    ).toBeVisible();

    await gotoReady(page, "/saved");
    const favorites = page.getByRole("region", { name: "Favorites" });
    await expect(favorites.getByRole("link")).toHaveCount(1);
    await favorites
      .getByRole("button", { name: /Remove from favorites: GST/ })
      .click();
    await expect(favorites).toContainText("Press the Favorite button");
  });
});

test.describe("search page", () => {
  test("filters results by category", async ({ page }) => {
    await gotoReady(page, "/search?q=area");
    const results = page.getByRole("main").getByRole("listitem");
    const all = await results.count();
    expect(all).toBeGreaterThan(3);
    await page
      .getByRole("group", { name: "Filter by category" })
      .getByRole("button", { name: /^Geometry/ })
      .click();
    await expect(page).toHaveURL(/category=geometry/);
    await expect.poll(() => results.count()).toBeLessThan(all);
    await expect(
      page.getByRole("link", { name: /Area Calculator/ }).first(),
    ).toBeVisible();
  });

  test("Enter in the header search opens all results", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "header search is the same component on mobile");
    await gotoReady(page, "/about");
    const box = page
      .getByRole("banner")
      .getByRole("combobox", { name: "Search calculators" });
    await box.fill("zzqxv");
    await box.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=zzqxv/);
    await expect(page.getByText("No calculators match")).toBeVisible();
  });
});

test.describe("keyboard shortcuts", () => {
  test.skip(({ isMobile }) => isMobile, "no physical keyboard on phones");

  test("help dialog, favorites and search focus", async ({ page }) => {
    await gotoReady(page, "/geometry/circle-calculator");
    await page.keyboard.press("?");
    const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.keyboard.press("f");
    await expect(
      page.getByRole("button", { name: /Favorited Circle/ }),
    ).toBeVisible();

    await page.keyboard.press("Control+k");
    await expect(page.getByRole("banner").getByRole("combobox")).toBeFocused();
    // Letters typed into a field are not shortcuts.
    await page.keyboard.type("f");
    await expect(
      page.getByRole("button", { name: /Favorited Circle/ }),
    ).toBeVisible();
  });

  test("H opens your calculators", async ({ page }) => {
    await gotoReady(page, "/");
    await page.keyboard.press("h");
    await expect(page).toHaveURL(/\/saved$/);
  });
});

test("print layout shows the result without site chrome", async ({ page }) => {
  await gotoReady(page, "/geometry/pythagorean-theorem-calculator?a=3&b=4");
  await expect(result(page)).toContainText("5 units");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(page.getByRole("contentinfo")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Formula" })).toBeHidden();
  await expect(result(page)).toBeVisible();
  await expect(result(page)).toContainText("Reopen this calculation:");
});
