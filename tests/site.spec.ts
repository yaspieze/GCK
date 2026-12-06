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
test('commission links preselect service and email draft is explicit', async({page})=>{
 await page.goto(base+'commissions/');
 await page.getByRole('link',{name:'Ask about vocals'}).click();
 await expect(page.getByLabel('What do you need?')).toHaveValue('Vocals');
 await page.getByLabel('Your name').fill('Test visitor');
 await page.getByLabel('Your idea').fill('A vocal feature for my next song.');
 await expect(page.getByRole('button',{name:'Open email draft'})).toBeVisible();
 await expect(page.getByText('Opens your email app. Nothing is sent until you send it.')).toBeVisible();
});
test('responsive cover images load and no em dashes in rendered text',async({page})=>{
 await page.route('https://api.rss2json.com/**',r=>r.abort());
 await page.goto(base);await page.locator('.covers').scrollIntoViewIfNeeded();
 const image=page.locator('.cover img').first();await expect(image).toHaveAttribute('srcset',/1200w/);
 await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBeTruthy();
 expect(await page.locator('body').innerText()).not.toContain('\u2014');
});
