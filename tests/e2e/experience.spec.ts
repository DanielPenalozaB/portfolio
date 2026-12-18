import { expect, test, type Locator } from "@playwright/test";
import { EXPERIENCE } from "../../src/data/experience";
import en from "../../src/i18n/locales/en";
import { formatDuration, totalMonths } from "../../src/utils/experience";

const opacity = (el: Locator) =>
  el.evaluate((node) => Number(getComputedStyle(node).opacity));

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#experience");
});

test("shows the total experience computed from the roles", async ({ page }) => {
  const expected = formatDuration(
    totalMonths(EXPERIENCE.map(({ start, end }) => ({ start, end }))),
    {
      year: en["experience.year"],
      years: en["experience.years"],
      month: en["experience.month"],
      months: en["experience.months"],
      and: en["experience.and"],
    },
  );
  await expect(page.locator("[data-exp-total-value]")).toHaveText(expected);
});

test("lists every role, and Globant's projects on a timeline", async ({
  page,
}) => {
  const entries = page.locator(".exp-entry");
  await expect(entries).toHaveCount(EXPERIENCE.length);
  const globant = entries.filter({ hasText: "Globant" });
  const projects = globant.locator("ol > li");
  await expect(projects).toHaveCount(EXPERIENCE[0].projects!.length);
  // The line runs between dots: every project but the last draws a segment.
  const segments = projects.locator("span.absolute.w-0\\.5");
  await expect(segments).toHaveCount(EXPERIENCE[0].projects!.length - 1);
});

test.describe("with a mouse", () => {
  test.skip(({ isMobile }) => isMobile, "hover only");

  test("hovering a role opens it and dims the others; Escape closes it", async ({
    page,
  }) => {
    const [first, second] = [
      page.locator(".exp-entry").nth(0),
      page.locator(".exp-entry").nth(1),
    ];
    const details = first.locator(".exp-details");
    await expect.poll(() => opacity(details)).toBe(0);

    await first.hover();
    await expect.poll(() => opacity(details)).toBe(1);
    await expect.poll(() => opacity(second)).toBeCloseTo(0.35);

    await page.keyboard.press("Escape");
    await expect.poll(() => opacity(details)).toBe(0);
    await expect.poll(() => opacity(second)).toBe(1);

    // Leaving and coming back opens it again.
    await page.mouse.move(0, 0);
    await first.hover();
    await expect.poll(() => opacity(details)).toBe(1);
  });

  test("keyboard focus opens a role and Escape dismisses it", async ({
    page,
  }) => {
    const second = page.locator(".exp-entry").nth(1);
    const details = second.locator(".exp-details");
    const link = second.locator("a").first();
    await link.focus();
    // A real Tab press, so the focus counts as keyboard focus (:focus-visible).
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect.poll(() => opacity(details)).toBe(1);

    await page.keyboard.press("Escape");
    await expect.poll(() => opacity(details)).toBe(0);
  });
});

test.describe("on a touch screen", () => {
  test.skip(({ isMobile }) => !isMobile, "touch only");

  test("a button opens and closes each role", async ({ page }) => {
    const entry = page.locator(".exp-entry").nth(1);
    const toggle = entry.locator(".exp-toggle");
    const details = entry.locator(".exp-details");
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect.poll(() => opacity(details)).toBe(1);
    await expect
      .poll(() => opacity(page.locator(".exp-entry").nth(0)))
      .toBeCloseTo(0.35);

    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => opacity(details)).toBe(0);
  });

  test("Escape closes an open role and returns focus to its button", async ({
    page,
  }) => {
    const toggle = page.locator(".exp-entry").nth(0).locator(".exp-toggle");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
  });
});
