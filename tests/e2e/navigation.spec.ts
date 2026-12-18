import { expect, test } from "@playwright/test";
import { useTheme } from "./helpers";

test("the language switch keeps you on the same page", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "the switch lives in the desktop header");
  await page.goto("/projects/murmur/");
  await page.getByRole("link", { name: "ES", exact: true }).click();
  await expect(page).toHaveURL(/\/es\/projects\/murmur\/?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/murmur\/?$/);
});

test("the theme toggle switches and remembers the theme", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "desktop toggle");
  await useTheme(page, "light");
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);
  await page.locator("#theme-toggle").click();
  await expect(html).toHaveClass(/dark/);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
});

test("a saved dark theme applies before the page renders", async ({ page }) => {
  await useTheme(page, "dark");
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the dark theme follows the system when nothing is saved", async ({
  browser,
}) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4410/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await context.close();
});

test("the mobile menu opens and closes", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  const toggle = page.locator("#menu-toggle");
  const menu = page.locator("#mobile-menu");
  // The closed menu fades out and is made inert, so it's out of the tab order and a11y tree.
  await expect(menu).toHaveAttribute("inert", "");
  await toggle.tap();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(menu).not.toHaveAttribute("inert");
  await expect(menu.getByRole("link").first()).toBeVisible();
  await menu.getByRole("link").first().tap();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toHaveAttribute("inert", "");
});

test("header links jump to their section", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop header");
  await page.goto("/");
  await page
    .locator("header nav")
    .getByRole("link", { name: "Experience" })
    .click();
  await expect(page.locator("#experience")).toBeInViewport();
});

test("a project card opens its case study", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("#projects a[href*='/projects/']").first();
  const href = await card.getAttribute("href");
  await card.click();
  await expect(page).toHaveURL(new RegExp(`${href}/?$`));
  await expect(page.locator("h1")).toBeVisible();
});

test("the profile card flips with a click or the keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const flip = page.getByRole("button", {
    name: "Flip the card to see my skills",
  });
  await expect(flip).toHaveAttribute("aria-pressed", "false");
  await flip.click();
  await expect(flip).toHaveAttribute("aria-pressed", "true");
  await flip.focus();
  await page.keyboard.press("Enter");
  await expect(flip).toHaveAttribute("aria-pressed", "false");
});
