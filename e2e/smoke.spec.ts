import { expect, test } from "@playwright/test";
import { gotoReady } from "./helpers";

test("home page lists categories and searches calculators", async ({
  page,
}) => {
  await gotoReady(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Financial Calculators/ }).first(),
  ).toBeVisible();

  const search = page
    .getByRole("combobox", { name: "Search calculators" })
    .last();
  await search.fill("birthday");
  await expect(
    page.getByRole("option", { name: /^Age Calculator/ }),
  ).toBeVisible();
  // Enter opens the top result: the exact title match.
  await search.press("Enter");
  await expect(page).toHaveURL(/\/age\/birthday-calculator$/);
});

test("age calculator computes an age against a fixed date", async ({
  page,
}) => {
  await gotoReady(page, "/age/age-calculator");
  await expect(page).toHaveTitle(
    /Age Calculator - Calculate Your Exact Age Online/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/age\/age-calculator$/,
  );

  await page.getByLabel("Date of birth").fill("2000-08-15");
  await page.getByLabel("Age as of").fill("2026-12-23");
  await page.getByRole("button", { name: "Calculate age" }).click();
  const result = page.getByRole("region", { name: "Result" });
  await expect(
    result.getByText("26 years, 4 months, 8 days", { exact: true }),
  ).toBeVisible();
  await expect(result.getByText("9,626", { exact: true })).toBeVisible();
});

test("percentage calculator validates and calculates", async ({ page }) => {
  await gotoReady(page, "/percentage/percentage-calculator");
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(page.getByText("Percentage (%) is required")).toBeVisible();

  await page.getByLabel("Percentage (%)").fill("18");
  await page.getByLabel("Of value").fill("2500");
  await page.getByLabel("Of value").press("Enter");
  await expect(page.locator("dd").filter({ hasText: /^450$/ })).toBeVisible();
});

test("theme toggle switches to dark mode and persists", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await gotoReady(page, "/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("unknown pages return 404", async ({ page }) => {
  const response = await gotoReady(page, "/finance/not-a-real-calculator");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});
