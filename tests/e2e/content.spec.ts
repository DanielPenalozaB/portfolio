import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

// certificates.ts imports images, which Playwright can't load, so read the URLs as text.
const credentialUrls = [
  ...readFileSync("src/data/certificates.ts", "utf8").matchAll(
    /url: "([^"]+)"/g,
  ),
].map((m) => m[1]);

test("every certificate links to its credential", async ({ page }) => {
  await page.goto("/#certificates");
  const section = page.locator("#certificates");
  expect(credentialUrls.length).toBeGreaterThan(0);
  for (const url of credentialUrls) {
    await expect(section.locator(`a[href="${url}"]`)).toHaveCount(1);
  }
  const images = section.locator("img");
  await images.first().scrollIntoViewIfNeeded();
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0);
  }
});

test("case study charts have a data table for screen readers", async ({
  page,
}) => {
  await page.goto("/projects/portfolio/");
  const tables = page.locator("figure details table");
  expect(await tables.count()).toBeGreaterThan(0);
});

test("case study images load", async ({ page }) => {
  await page.goto("/projects/murmur/");
  const imgs = page.locator("main img");
  for (const img of await imgs.all()) {
    if (!(await img.isVisible())) continue;
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0);
  }
});

test("blog posts list on the blog page and open", async ({ page }) => {
  await page.goto("/blog/");
  const post = page.locator("main a[href^='/blog/']").first();
  await post.click();
  await expect(page.locator("article, main").first()).toContainText(
    /\w{20,}|Astro/,
  );
  await expect(page.locator("h1")).toBeVisible();
});
