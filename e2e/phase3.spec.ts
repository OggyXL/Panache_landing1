import { expect, test, type Page } from "@playwright/test";
import { gotoReady } from "./helpers";

const result = (page: Page) => page.getByRole("region", { name: "Result" });
const fill = (page: Page, label: string, value: string) =>
  page.getByLabel(label, { exact: true }).fill(value);

test.describe("loans", () => {
  test("EMI with yearly and monthly schedules", async ({ page }) => {
    await gotoReady(page, "/finance/emi-calculator");
    await fill(page, "Loan amount", "1000000");
    await fill(page, "Interest rate (per year)", "10");
    await fill(page, "Loan tenure", "5");
    await page.getByRole("button", { name: "Calculate" }).click();
    await expect(
      result(page).getByText("₹21,247", { exact: true }),
    ).toBeVisible();
    await expect(result(page)).toContainText("₹2,74,823");

    const schedule = page.getByRole("table", { name: "Yearly schedule" });
    await expect(schedule.locator("tbody tr")).toHaveCount(5);
    await page.getByLabel("Show month by month").check();
    await expect(
      page.getByRole("table", { name: "Monthly schedule" }).locator("tbody tr"),
    ).toHaveCount(60);
  });

  test("validates required fields", async ({ page }) => {
    await gotoReady(page, "/finance/home-loan-calculator");
    await page.getByRole("button", { name: "Calculate" }).click();
    await expect(page.getByText("Loan amount is required")).toBeVisible();
    await expect(result(page)).toContainText("Fill in the fields");
  });

  test("schedule does not overflow the mobile viewport", async ({ page }) => {
    await gotoReady(page, "/finance/car-loan-calculator");
    await fill(page, "Car loan amount", "800000");
    await fill(page, "Interest rate (per year)", "9");
    await fill(page, "Loan tenure", "5");
    await page.keyboard.press("Enter");
    await expect(result(page)).toContainText("₹16,607");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test("GST adds, removes and splits tax", async ({ page }) => {
  await gotoReady(page, "/finance/gst-calculator");
  await fill(page, "Amount before GST", "1000");
  await page.getByRole("button", { name: "18%", exact: true }).click();
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(
    result(page).getByText("₹1,180.00", { exact: true }),
  ).toBeVisible();
  await expect(result(page)).toContainText("CGST (9%)");
  await expect(result(page)).toContainText("₹90.00");

  await page.getByText("Remove GST", { exact: true }).click();
  await page.getByText("Between states (IGST)", { exact: true }).click();
  await fill(page, "Amount including GST", "1180");
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(
    result(page).getByText("₹1,000.00", { exact: true }),
  ).toBeVisible();
  await expect(result(page)).toContainText("IGST (18%)");
});

test.describe("income tax", () => {
  test("shows the financial year and nil tax up to ₹12.75 lakh salary", async ({
    page,
  }) => {
    await gotoReady(page, "/finance/income-tax-calculator");
    await expect(
      page.getByText("FY 2026-27", { exact: true }).first(),
    ).toBeVisible();
    await fill(page, "Gross salary or pension (per year)", "1275000");
    await page.getByRole("button", { name: "Calculate" }).click();
    await expect(
      result(page).getByText("₹0", { exact: true }).first(),
    ).toBeVisible();
    await expect(result(page)).toContainText("₹12,00,000");
    await expect(
      page.getByRole("table", { name: /Slab-wise tax/ }),
    ).toBeVisible();
  });

  test("old regime shows deduction fields", async ({ page }) => {
    await gotoReady(page, "/finance/income-tax-calculator");
    await expect(page.getByLabel("80C investments")).toHaveCount(0);
    await page.getByText("Old regime", { exact: true }).click();
    await expect(page.getByLabel("80C investments")).toBeVisible();
  });

  test("compares old and new regimes", async ({ page }) => {
    await gotoReady(page, "/finance/old-vs-new-tax-regime-calculator");
    await fill(page, "Gross salary or pension (per year)", "1500000");
    await fill(page, "80C investments", "150000");
    await fill(page, "80D health insurance", "25000");
    await fill(page, "Home loan interest", "200000");
    await page.getByRole("button", { name: "Calculate" }).click();
    await expect(result(page)).toContainText("New regime saves ₹42,900");
    const table = page.getByRole("table", { name: "Side-by-side comparison" });
    await expect(table).toContainText("₹97,500");
    await expect(table).toContainText("₹1,40,400");
  });
});

test("in-hand salary from CTC", async ({ page }) => {
  await gotoReady(page, "/finance/in-hand-salary-calculator");
  await fill(page, "Annual CTC", "1200000");
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(
    result(page).getByText("₹87,792", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("table", { name: "Salary breakdown" }),
  ).toContainText("₹10,53,500");
});

test("SIP and FD projections", async ({ page }) => {
  await gotoReady(page, "/finance/sip-calculator");
  await fill(page, "Monthly investment", "10000");
  await fill(page, "Expected return rate (per year)", "12");
  await fill(page, "Time period", "10");
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(result(page)).toContainText("₹23,23,391");

  await gotoReady(page, "/finance/fd-calculator");
  await fill(page, "Deposit amount", "100000");
  await fill(page, "Interest rate (per year)", "7");
  await fill(page, "Years", "2");
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(result(page)).toContainText("₹1,14,888");
});
