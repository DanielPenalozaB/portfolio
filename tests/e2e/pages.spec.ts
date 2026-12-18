import { expect, test } from "@playwright/test";
import { sitemapPaths, trackErrors } from "./helpers";

const paths = sitemapPaths();

test("the sitemap lists both languages", () => {
  expect(paths).toContain("/");
  expect(paths).toContain("/es/");
  expect(paths.length).toBeGreaterThan(10);
});

for (const path of paths) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);

    const locale = path.startsWith("/es") ? "es" : "en";
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page).toHaveTitle(/\S/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.{20,}/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https:\/\//,
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test("every internal link points to a page that exists", async ({
  page,
  request,
}) => {
  const links = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    const hrefs = await page.$$eval("a[href]", (as) =>
      as.map((a) => (a as HTMLAnchorElement).href),
    );
    for (const href of hrefs) {
      const url = new URL(href);
      if (url.hostname === "127.0.0.1") links.add(url.pathname);
    }
  }
  const broken: string[] = [];
  for (const link of links) {
    const res = await request.get(link);
    if (res.status() !== 200) broken.push(`${res.status()} ${link}`);
  }
  expect(broken).toEqual([]);
});

test("unknown pages get the 404 page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
});

test("the RSS feed and robots.txt are served", async ({ request }) => {
  const rss = await request.get("/rss.xml");
  expect(rss.status()).toBe(200);
  expect(await rss.text()).toContain("<item>");
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toMatch(/Sitemap: https:\/\//);
});

test("hreflang alternates point to the other language", async ({ page }) => {
  await page.goto("/projects/murmur/");
  await expect(page.locator('link[hreflang="es"]')).toHaveAttribute(
    "href",
    /\/es\/projects\/murmur/,
  );
  await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1);
});
