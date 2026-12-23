import { expect, test } from "@playwright/test";
import { gotoReady } from "./helpers";

test.describe("standard calculator", () => {
  test("calculates with the keypad", async ({ page }) => {
    await gotoReady(page, "/basic/standard-calculator");
    for (const key of [
      "Open bracket",
      "2",
      "Plus",
      "3",
      "Close bracket",
      "Multiply",
      "4",
    ]) {
      await page.getByRole("button", { name: key, exact: true }).click();
    }
    await expect(page.locator("#expression")).toHaveValue("(2+3)×4");
    await page.getByRole("button", { name: "Equals" }).click();
    await expect(page.locator("output[for=expression]")).toHaveText("20");
    await expect(
      page.getByRole("complementary", { name: "History" }),
    ).toContainText("(2+3)×4");
  });

  test("supports the physical keyboard", async ({ page, isMobile }) => {
    test.skip(isMobile, "physical keyboard is desktop-only");
    await gotoReady(page, "/basic/standard-calculator");
    await page.locator("body").click();
    await page.keyboard.type("200+10%");
    await page.keyboard.press("Enter");
    await expect(page.locator("output[for=expression]")).toHaveText("220");
    // An operator after "=" continues from the answer.
    await page.keyboard.type("/4");
    await page.keyboard.press("Enter");
    await expect(page.locator("output[for=expression]")).toHaveText("55");
    await page.keyboard.press("Escape");
    await expect(page.locator("#expression")).toHaveValue("");
  });

  test("shows friendly errors", async ({ page }) => {
    await gotoReady(page, "/basic/standard-calculator");
    await page.locator("#expression").fill("5/0");
    await page.getByRole("button", { name: "Equals" }).click();
    await expect(page.locator("output[for=expression]")).toHaveText(
      "Cannot divide by zero",
    );
  });

  test("history persists, reopens and deletes entries", async ({ page }) => {
    await gotoReady(page, "/basic/standard-calculator");
    await page.locator("#expression").fill("7*6");
    await page.getByRole("button", { name: "Equals" }).click();
    await page.reload();
    const history = page.getByRole("complementary", { name: "History" });
    await history.getByRole("button", { name: /^7\*6/ }).click();
    await expect(page.locator("#expression")).toHaveValue("7*6");
    await history
      .getByRole("button", { name: "Delete 7*6 from history" })
      .click();
    await expect(history).toContainText("Your calculations appear here");
  });
});

test("scientific calculator switches angle modes", async ({ page }) => {
  await gotoReady(page, "/scientific/scientific-calculator");
  await page.locator("#expression").fill("sin(90)");
  await page.getByRole("button", { name: "Equals" }).click();
  await expect(page.locator("output[for=expression]")).toHaveText("1");

  await page.getByText("Radians", { exact: true }).click();
  await page.locator("#expression").fill("cos(π)");
  await page.getByRole("button", { name: "Equals" }).click();
  await expect(page.locator("output[for=expression]")).toHaveText("-1");

  await page.getByLabel("Display precision").selectOption("sci");
  await page.locator("#expression").fill("12345.678");
  await page.getByRole("button", { name: "Equals" }).click();
  await expect(page.locator("output[for=expression]")).toHaveText(
    "1.2345678e+4",
  );
});

test("date difference counts days and weekdays", async ({ page }) => {
  await gotoReady(page, "/date-time/date-difference-calculator");
  await page.getByLabel("Start date", { exact: true }).fill("2024-01-01");
  await page.getByLabel("End date", { exact: true }).fill("2024-03-01");
  await page.getByRole("button", { name: "Calculate difference" }).click();
  const result = page.getByRole("region", { name: "Result" });
  await expect(
    result.getByText("0 years, 2 months, 0 days", { exact: true }),
  ).toBeVisible();
  await expect(result.getByText("60", { exact: true })).toBeVisible();
});

test.describe("unit converters", () => {
  test("convert instantly, swap and show formulas", async ({ page }) => {
    await gotoReady(page, "/unit-converters/length-converter");
    const result = page.getByRole("status", { name: "Result" });
    await page.getByLabel("Value", { exact: true }).fill("10");
    await page.getByLabel("From", { exact: true }).selectOption("ft");
    await page.getByLabel("To", { exact: true }).selectOption("in");
    await expect(result).toContainText("120");
    await expect(page.getByText("in = ft × 12")).toBeVisible();

    await page.getByRole("button", { name: "Swap units" }).click();
    await expect(page.getByLabel("From", { exact: true })).toHaveValue("in");
    await expect(page.getByLabel("Value", { exact: true })).toHaveValue("120");
    await expect(result).toContainText("10");
  });

  test("temperature converter rejects values below absolute zero", async ({
    page,
  }) => {
    await gotoReady(page, "/unit-converters/temperature-converter");
    await page.getByLabel("Value", { exact: true }).fill("100");
    await expect(page.getByRole("status", { name: "Result" })).toContainText(
      "212",
    );
    await page.getByLabel("Value", { exact: true }).fill("-300");
    await expect(
      page.getByText("Value cannot be below -273.15 °C"),
    ).toBeVisible();
  });

  test("saves recent conversions", async ({ page }) => {
    await gotoReady(page, "/unit-converters/weight-converter");
    await page.getByLabel("Value", { exact: true }).fill("70");
    const recent = page.getByRole("complementary", {
      name: "Recent conversions",
    });
    await expect(recent).toContainText("70 kg", { timeout: 5000 });
  });
});
