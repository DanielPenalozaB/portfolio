import { expect, test, type Page } from "@playwright/test";

// The dot grid lights up and pushes dots near the pointer. Once the pointer leaves, every
// dot has to go back to how it looked before (a past bug left a trail of lit dots).

/** Saves the canvas pixels in the page, to compare against later without copying them out. */
const saveBaseline = (page: Page) =>
  page.locator(".dot-grid canvas").evaluate((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d")!;
    (window as any).__dotGridBaseline = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height,
    ).data;
  });

/** Share of pixels that differ from the baseline. */
const changedShare = (page: Page) =>
  page.locator(".dot-grid canvas").evaluate((canvas: HTMLCanvasElement) => {
    const before: Uint8ClampedArray = (window as any).__dotGridBaseline;
    const now = canvas
      .getContext("2d")!
      .getImageData(0, 0, canvas.width, canvas.height).data;
    let changed = 0;
    for (let i = 0; i < now.length; i += 4) {
      const delta =
        Math.abs(now[i] - before[i]) +
        Math.abs(now[i + 1] - before[i + 1]) +
        Math.abs(now[i + 2] - before[i + 2]) +
        Math.abs(now[i + 3] - before[i + 3]);
      if (delta > 8) changed++;
    }
    return changed / (now.length / 4);
  });

test("the dot grid reacts to the pointer and returns to rest after it leaves", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  await saveBaseline(page);

  // Sweep across the hero quickly enough to push dots, then stop near the middle.
  await page.mouse.move(100, 300);
  await page.mouse.move(900, 500, { steps: 6 });
  await page.mouse.move(600, 400, { steps: 3 });
  await page.waitForTimeout(150);
  expect(await changedShare(page)).toBeGreaterThan(0.001);

  // The pointer leaves the window.
  await page.evaluate(() =>
    document.dispatchEvent(new MouseEvent("mouseout", { relatedTarget: null })),
  );
  await expect.poll(() => changedShare(page), { timeout: 5_000 }).toBe(0);
});

test("the dot grid stays still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await saveBaseline(page);
  await page.mouse.move(100, 300);
  await page.mouse.move(900, 500, { steps: 6 });
  await page.waitForTimeout(200);
  expect(await changedShare(page)).toBe(0);
});
