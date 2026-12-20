import { expect, test, type Locator, type Page } from "@playwright/test";
import { useTheme } from "../e2e/helpers";

// Each snapshot is one section, so a change shows up where it happened and doesn't
// invalidate every other image. Anything that changes by itself is pinned: the clock is
// frozen (the experience total is recalculated in the browser from today's date), the
// copyright year is fixed, and the canvases (dot grid, light rays) are hidden.

const FROZEN_NOW = new Date("2026-12-18T12:00:00Z");

const themes = ["light", "dark"] as const;

async function open(page: Page, path: string) {
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Keep the sticky header from covering the top of each section (relative leaves it at the
  // top of the page at its real width, which absolute doesn't), and hide the skip link:
  // it's fixed to the viewport, so in a picture of a section taller than the screen it lands
  // somewhere different each time. Both are covered by the end-to-end tests.
  await page.addStyleTag({
    content: [
      "body > header, header.sticky, header.fixed { position: relative !important; }",
      'a[href="#main-content"] { display: none !important; }',
      "canvas { visibility: hidden !important; }",
    ].join("\n"),
  });
  // The year is written at build time, so a build in January would change the footer.
  await page
    .locator("footer span")
    .filter({ hasText: "©" })
    .evaluate((el) => {
      el.textContent = (el.textContent ?? "").replace(/\d{4}/, "2026");
    });
}

/** Waits for lazy images in a section to load before taking its picture. */
async function settle(section: Locator) {
  await section.scrollIntoViewIfNeeded();
  await section.evaluate(async (el) => {
    await Promise.all(
      [...el.querySelectorAll("img")].map((img) => {
        img.loading = "eager";
        return img.complete
          ? img.decode().catch(() => {})
          : img.decode().catch(() => {});
      }),
    );
  });
}

const homeSections = [
  "orbital-hero",
  "projects",
  "tnt",
  "experience",
  "certificates",
  "thoughts",
];

for (const theme of themes) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => useTheme(page, theme));

    test("homepage sections", async ({ page }) => {
      await open(page, "/");
      await expect(
        page.locator("body > header, header").first(),
      ).toHaveScreenshot(`home-header-${theme}.png`);
      for (const id of homeSections) {
        const section = page.locator(`section#${id}`);
        await settle(section);
        await expect(section, `section #${id}`).toHaveScreenshot(
          `home-${id}-${theme}.png`,
        );
      }
      const footer = page.locator("footer");
      await settle(footer);
      await expect(footer).toHaveScreenshot(`home-footer-${theme}.png`);
    });

    test("case study and blog post, top of the page", async ({ page }) => {
      for (const [name, path] of [
        ["case-study", "/projects/portfolio/"],
        ["case-study-es", "/es/projects/savesphere/"],
        ["blog-post", "/blog/why-i-chose-astro/"],
        ["blog-post-es", "/es/blog/why-i-built-murmur/"],
        ["404", "/this-page-does-not-exist"],
      ]) {
        await open(page, path);
        await expect(page, name).toHaveScreenshot(`${name}-${theme}.png`);
      }
    });
  });
}

test("an open experience entry", async ({ page, isMobile }) => {
  await open(page, "/");
  const section = page.locator("section#experience");
  await settle(section);
  if (isMobile) {
    await section.getByRole("button", { expanded: false }).first().tap();
  } else {
    await section.locator(".exp-entry").first().hover();
  }
  await page.waitForTimeout(400);
  await expect(section).toHaveScreenshot("experience-open.png");
});
