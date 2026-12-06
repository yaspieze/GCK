import { test, expect } from "@playwright/test";
const base = "http://127.0.0.1:5174/GCK/";
test("desktop homepage, song search and empty state", async ({ page }) => {
  await page.route("https://api.rss2json.com/**", (r) => r.abort());
  await page.goto(base);
  await expect(
    page.getByRole("heading", { name: "Latest Song" }),
  ).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.locator(".latest-image")).toHaveAttribute(
    "href",
    /youtube.com\/watch/,
  );
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Music", exact: true })
    .click();
  await expect(page.locator(".song")).toHaveCount(40);
  await page.getByRole("searchbox").fill("ruthless");
  await expect(page.locator(".song")).toHaveCount(1);
  await page.getByRole("searchbox").fill("zzzzxxxyyy");
  await expect(page.locator(".empty-state")).toBeVisible();
  await page.getByRole("button", { name: "Show all songs" }).click();
  await expect(page.locator(".song")).toHaveCount(40);
});
test("mobile navigation and page width", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.route("https://api.rss2json.com/**", (r) => r.abort());
  await page.goto(base);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Say hello" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await context.close();
});
