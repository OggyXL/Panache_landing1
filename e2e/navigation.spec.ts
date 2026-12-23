import { expect, test } from "@playwright/test";

test("category menu opens, navigates and closes", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const toggle = isMobile
    ? page.getByRole("button", { name: "Open menu" })
    : page.getByRole("button", { name: "Categories" });
  await toggle.click();

  const menu = page.getByRole("navigation", { name: "Category menu" });
  await expect(menu).toBeVisible();
  await menu
    .getByRole("link", { name: "Health and Fitness Calculators" })
    .click();

  await expect(page).toHaveURL(/\/health$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Health and Fitness Calculators",
  );
  await expect(menu).toBeHidden();
});

test("category menu closes with Escape", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard flow is desktop-only");
  await page.goto("/");
  await page.getByRole("button", { name: "Categories" }).click();
  const menu = page.getByRole("navigation", { name: "Category menu" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("category chips switch between categories", async ({ page }) => {
  await page.goto("/health");
  await expect(page.getByText(/informational estimates only/)).toBeVisible();
  const chips = page.getByRole("navigation", { name: "Switch category" });
  await expect(chips.getByRole("link", { name: "Health" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await chips.getByRole("link", { name: "Finance" }).click();
  await expect(page).toHaveURL(/\/finance$/);
});

test("footer links to info pages", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Site information" })
    .getByRole("link", { name: "Privacy Policy" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Privacy Policy",
  );
  await expect(page).toHaveTitle("Privacy Policy | Qalviro");
});
