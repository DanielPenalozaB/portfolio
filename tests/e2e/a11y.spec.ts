import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { useTheme } from "./helpers";

const pages = [
  "/",
  "/es/",
  "/projects/portfolio/",
  "/es/projects/recoagua/",
  "/projects/savesphere/",
  "/blog/",
  "/blog/why-i-chose-astro/",
  "/blog/why-i-built-murmur/",
  "/es/blog/why-i-built-murmur/",
  "/es/blog/",
  "/this-page-does-not-exist",
];

for (const theme of ["light", "dark"] as const) {
  for (const path of pages) {
    test(`${path} has no WCAG A/AA violations (${theme})`, async ({ page }) => {
      await useTheme(page, theme);
      // Reduced motion shows the scroll-reveal content right away, so axe sees it.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path, { waitUntil: "networkidle" });
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const summary = violations.map(
        (v) =>
          `${v.id} (${v.impact}): ${v.nodes
            .map((n) => n.target.join(" "))
            .slice(0, 3)
            .join(", ")}`,
      );
      expect(summary).toEqual([]);
    });
  }
}
