import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { FLAGS } from "../../src/flags";
import { sitemapPaths, trackErrors, useTheme } from "./helpers";

/** The build with every flag on (`npm run build:flags`). */
const FLAGS_ON = "http://127.0.0.1:4411";
const pages = ["/services/", "/es/services/"];

test.describe("services flag off", () => {
  test.skip(FLAGS.services, "the services page is published");

  test("the page doesn't exist and nothing links to it", async ({
    page,
    request,
  }) => {
    for (const path of pages) {
      expect((await request.get(path)).status()).toBe(404);
      expect(sitemapPaths()).not.toContain(path);
    }
    for (const path of ["/", "/es/"]) {
      await page.goto(path);
      await expect(page.locator("a[href*='services']")).toHaveCount(0);
    }
  });
});

test.describe("services flag on", () => {
  test.use({ baseURL: FLAGS_ON });

  for (const path of pages) {
    test(`${path} renders, with its links and language switch`, async ({
      page,
      request,
    }) => {
      const errors = trackErrors(page);
      const response = await page.goto(path, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        path.startsWith("/es") ? "es" : "en",
      );
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main a[href^='mailto:']")).toBeVisible();
      await expect(page.locator("main article")).toHaveCount(2);

      const hrefs = await page.$$eval("a[href^='/']", (links) =>
        links.map((link) => link.getAttribute("href")!),
      );
      const other = pages.find((p) => p !== path)!;
      expect(hrefs).toContain(other);
      for (const href of new Set(hrefs))
        expect((await request.get(href)).status(), href).toBe(200);
      expect(errors).toEqual([]);
    });

    for (const theme of ["light", "dark"] as const) {
      test(`${path} has no WCAG A/AA violations (${theme})`, async ({
        page,
      }) => {
        await useTheme(page, theme);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path, { waitUntil: "networkidle" });
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual(
          [],
        );
      });
    }

    test(`${path} fits every width, with the extra header link`, async ({
      page,
    }) => {
      for (const width of [320, 412, 768, 1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const problems = await page.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          const visible = [
            ...document.querySelectorAll("header nav a, header nav button"),
            ...document.querySelectorAll("main *"),
          ].map((el) => el.getBoundingClientRect());
          const links = [
            ...document.querySelectorAll("header nav a[title]"),
          ].filter((el) => el.getClientRects().length > 0);
          return {
            outside: visible.filter((box) => box.right > limit + 1).length,
            wrapped: links.filter(
              (el) => el.getBoundingClientRect().height > 60,
            ).length,
          };
        });
        expect(problems, `${width}px`).toEqual({ outside: 0, wrapped: 0 });
      }
    });
  }

  test("the header links to it", async ({ page }) => {
    await page.goto("/");
    await page
      .locator("header nav")
      .getByRole("link", { name: "Services" })
      .click();
    await expect(page).toHaveURL(/\/services\/?$/);
  });
});
