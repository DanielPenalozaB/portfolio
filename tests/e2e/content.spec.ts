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

for (const [locale, prefix] of [
  ["en", ""],
  ["es", "/es"],
]) {
  test(`the ${locale} blog lists its own posts, which open and link to their translation`, async ({
    page,
  }) => {
    await page.goto(`${prefix}/blog/`);
    const links = page.locator("main a");
    const hrefs = await links.evaluateAll((as) =>
      as.map((a) => a.getAttribute("href")),
    );
    expect(hrefs.length).toBeGreaterThan(1);
    for (const href of hrefs)
      expect(href).toMatch(new RegExp(`^${prefix}/blog/[^/]+/$`));

    await links.first().click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/blog/[^/]+/$`));
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("h1")).toBeVisible();

    const other = locale === "en" ? "es" : "en";
    const alternate = await page
      .locator(`link[rel="alternate"][hreflang="${other}"]`)
      .getAttribute("href");
    const translation = await page.request.get(new URL(alternate!).pathname);
    expect(translation.status()).toBe(200);
  });
}
