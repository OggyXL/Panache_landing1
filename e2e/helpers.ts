import type { Page } from "@playwright/test";

/**
 * Navigate and wait until scripts have loaded and the page is hydrated.
 * Typing into a server-rendered form before hydration can be discarded.
 */
export async function gotoReady(page: Page, url: string) {
  return page.goto(url, { waitUntil: "networkidle" });
}
