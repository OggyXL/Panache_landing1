import { expect, test, type Page } from "@playwright/test";
import { gotoReady } from "./helpers";

const result = (page: Page) => page.getByRole("region", { name: "Result" });
const fill = (page: Page, label: string, value: string) =>
  page.getByLabel(label, { exact: true }).fill(value);
const calc = (page: Page) =>
  page.getByRole("button", { name: "Calculate" }).click();

test.describe("formula engine", () => {
  test("BMI in metric and imperial", async ({ page }) => {
    await gotoReady(page, "/health/bmi-calculator");
    await fill(page, "Weight", "70");
    await fill(page, "Height", "175");
    await calc(page);
    await expect(result(page).getByText("22.9", { exact: true })).toBeVisible();
    await expect(result(page)).toContainText("Normal weight");
    await expect(
      page.getByRole("table", { name: "WHO adult BMI categories" }),
    ).toBeVisible();

    await page
      .getByRole("group", { name: "Units" })
      .getByText("Imperial")
      .click();
    await fill(page, "Weight", "154");
    await fill(page, "Height (feet)", "5");
    await fill(page, "Height (inches)", "9");
    await calc(page);
    await expect(result(page)).toContainText("22.7");
  });

  test("shows field errors from validation and calculation", async ({
    page,
  }) => {
    await gotoReady(page, "/geometry/pythagorean-theorem-calculator");
    await calc(page);
    await expect(page.getByText("Leg a is required")).toBeVisible();
    await page
      .getByRole("group", { name: "Find" })
      .getByText("Missing leg")
      .click();
    await fill(page, "Hypotenuse c", "5");
    await fill(page, "Known leg", "13");
    await calc(page);
    await expect(
      page.getByText("The hypotenuse must be longer than the known leg"),
    ).toBeVisible();
    await fill(page, "Hypotenuse c", "13");
    await fill(page, "Known leg", "5");
    await calc(page);
    await expect(
      result(page).getByText("12 units", { exact: true }),
    ).toBeVisible();
  });

  test("switches shape with a select", async ({ page }) => {
    await gotoReady(page, "/geometry/area-calculator");
    await page
      .getByLabel("Shape")
      .selectOption({ label: "Triangle (three sides)" });
    await fill(page, "Side a", "3");
    await fill(page, "Side b", "4");
    await fill(page, "Side c", "5");
    await calc(page);
    await expect(
      result(page).getByText("6 units²", { exact: true }),
    ).toBeVisible();
  });

  test("great-circle distance", async ({ page }) => {
    await gotoReady(page, "/travel/distance-calculator");
    await fill(page, "From latitude", "28.6139");
    await fill(page, "From longitude", "77.2090");
    await fill(page, "To latitude", "19.0760");
    await fill(page, "To longitude", "72.8777");
    await calc(page);
    await expect(result(page)).toContainText(/1,14\d\.\d+ km/);
    await expect(result(page)).toContainText("SSW");
  });

  test("concrete materials", async ({ page }) => {
    await gotoReady(page, "/construction/concrete-calculator");
    await page
      .getByRole("group", { name: "Pour type" })
      .getByText("I know the volume")
      .click();
    await fill(page, "Concrete volume", "1");
    await fill(page, "Wastage allowance", "0");
    await calc(page);
    await expect(result(page)).toContainText("8.07 bags");
  });
});

test.describe("statistics", () => {
  test("descriptive statistics from pasted data", async ({ page }) => {
    await gotoReady(page, "/statistics/standard-deviation-calculator");
    await page.getByLabel("Data set").fill("2, 4, 4, 4\n5 5 7 9");
    await page.getByText("Population (n)", { exact: true }).click();
    await calc(page);
    await expect(
      result(page).getByText("2", { exact: true }).first(),
    ).toBeVisible();
    await expect(result(page)).toContainText("Population standard deviation");
  });

  test("rejects non-numbers", async ({ page }) => {
    await gotoReady(page, "/statistics/mean-calculator");
    await page.getByLabel("Data set").fill("1, 2, apple");
    await calc(page);
    await expect(page.getByText('Not a number: "apple"')).toBeVisible();
  });

  test("regression with prediction", async ({ page }) => {
    await gotoReady(page, "/statistics/regression-calculator");
    await page.getByLabel("X values").fill("1 2 3 4");
    await page.getByLabel("Y values").fill("3 5 7 9");
    await fill(page, "Predict y for x (optional)", "10");
    await calc(page);
    await expect(result(page)).toContainText("y = 2x + 1");
    await expect(result(page)).toContainText("21");
  });
});

test.describe("education", () => {
  test("GPA with letter grades and added rows", async ({ page }) => {
    await gotoReady(page, "/education/gpa-calculator");
    await page.getByLabel("Course 1 Grade").selectOption("A+");
    await page.getByLabel("Course 1 Credits").fill("4");
    await page.getByLabel("Course 2 Grade").selectOption("A");
    await page.getByLabel("Course 2 Credits").fill("3");
    await page.getByRole("button", { name: "Add course" }).click();
    await page.getByLabel("Course 5 Grade").selectOption("O");
    await page.getByLabel("Course 5 Credits").fill("2");
    await calc(page);
    await expect(result(page).getByText("8.89", { exact: true })).toBeVisible();
  });

  test("attendance margin", async ({ page }) => {
    await gotoReady(page, "/education/attendance-calculator");
    await fill(page, "Classes attended", "45");
    await fill(page, "Total classes held", "50");
    await calc(page);
    await expect(result(page)).toContainText("90%");
    await expect(result(page)).toContainText("10");
  });
});

test("routing-only calculators stay coming soon", async ({ page }) => {
  const response = await page.goto("/travel/driving-distance-calculator");
  expect(response?.status()).toBe(404);
  await gotoReady(page, "/travel");
  await expect(page.getByText("Driving Distance Calculator")).toBeVisible();
});
