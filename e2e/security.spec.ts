import { expect, test, type Page } from "@playwright/test";
import { gotoReady } from "./helpers";

/** Collect console errors: CSP blocks, bad headers, hydration mismatches. */
function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`${page.url()}: ${msg.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`${page.url()}: ${error}`));
  return problems;
}

test("security headers are set and the page works under the CSP", async ({
  page,
}) => {
  const problems = watchConsole(page);
  const response = await gotoReady(
    page,
    "/geometry/pythagorean-theorem-calculator?a=3&b=4",
  );
  const headers = response!.headers();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  // Hydrated and interactive: the link's inputs were calculated.
  await expect(page.getByRole("region", { name: "Result" })).toContainText(
    "5 units",
  );
  expect(problems).toEqual([]);
});

test("main pages load without console errors", async ({ page }) => {
  const problems = watchConsole(page);
  for (const url of [
    "/",
    "/finance",
    "/finance/emi-calculator?amount=500000&rate=8.5&tenure=5",
    "/scientific/scientific-calculator",
    "/unit-converters/length-converter",
    "/search?q=bmi",
    "/saved",
    "/does-not-exist",
  ]) {
    await gotoReady(page, url);
  }
  // The 404 page itself is expected to log its 404 response.
  expect(problems.filter((p) => !/404 \(Not Found\)/.test(p))).toEqual([]);
});
