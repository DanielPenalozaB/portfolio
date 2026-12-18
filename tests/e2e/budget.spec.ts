import { expect, test, type Page } from "@playwright/test";
import { gzipSync } from "node:zlib";

// Performance budget: what a visitor downloads, in KB, for the pages that matter most.
// Byte counts don't vary between runs the way Lighthouse scores do on CI machines, so a PR
// that makes a page heavier fails here instead of slowly lowering the PageSpeed score.
// JS, HTML and CSS are measured gzipped (as nginx serves them); images and fonts as is.
// Raise a limit on purpose, in the same PR as the change that needs it.

interface Budget {
  /** JavaScript run before the visitor scrolls. */
  jsBeforeScroll: number;
  /** All JavaScript once the page has been scrolled to the end (lazy islands included). */
  jsTotal: number;
  html: number;
  css: number;
  imagesBeforeScroll: number;
  imagesTotal: number;
  fonts: number;
  requestsBeforeScroll: number;
}

const budgets: Record<string, Budget> = {
  "/": {
    jsBeforeScroll: 40,
    jsTotal: 130,
    html: 38,
    css: 5,
    imagesBeforeScroll: 240,
    imagesTotal: 470,
    fonts: 130,
    requestsBeforeScroll: 60,
  },
  "/projects/portfolio/": {
    jsBeforeScroll: 10,
    jsTotal: 10,
    html: 32,
    css: 5,
    imagesBeforeScroll: 100,
    imagesTotal: 230,
    fonts: 130,
    requestsBeforeScroll: 12,
  },
  "/blog/why-i-chose-astro/": {
    jsBeforeScroll: 10,
    jsTotal: 10,
    html: 28,
    css: 5,
    imagesBeforeScroll: 40,
    imagesTotal: 40,
    fonts: 130,
    requestsBeforeScroll: 12,
  },
  "/blog/why-i-built-murmur/": {
    jsBeforeScroll: 10,
    jsTotal: 10,
    html: 28,
    css: 5,
    imagesBeforeScroll: 100,
    imagesTotal: 200,
    fonts: 130,
    requestsBeforeScroll: 12,
  },
};

interface Download {
  path: string;
  type: string;
  bytes: number;
  gzipped: number;
  afterScroll: boolean;
}

async function measure(page: Page, path: string) {
  const downloads: Download[] = [];
  let afterScroll = false;
  const pending: Promise<void>[] = [];
  page.on("response", (response) => {
    const scrolled = afterScroll;
    pending.push(
      response
        .body()
        .then((body) => {
          downloads.push({
            path: new URL(response.url()).pathname,
            type: response.request().resourceType(),
            bytes: body.length,
            gzipped: gzipSync(body).length,
            afterScroll: scrolled,
          });
        })
        .catch(() => {}),
    );
  });

  await page.goto(path, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  await Promise.all(pending);
  afterScroll = true;

  // Scroll to the end in steps, so lazy images and client:visible islands load.
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(60);
  }
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
  await Promise.all(pending);

  const kb = (list: Download[], key: "bytes" | "gzipped") =>
    Math.round((list.reduce((sum, d) => sum + d[key], 0) / 1024) * 10) / 10;
  const of = (type: string, onlyBeforeScroll = false) =>
    downloads.filter(
      (d) => d.type === type && (!onlyBeforeScroll || !d.afterScroll),
    );

  const measured: Budget = {
    jsBeforeScroll: kb(of("script", true), "gzipped"),
    jsTotal: kb(of("script"), "gzipped"),
    html: kb(of("document"), "gzipped"),
    css: kb(of("stylesheet"), "gzipped"),
    imagesBeforeScroll: kb(of("image", true), "bytes"),
    imagesTotal: kb(of("image"), "bytes"),
    fonts: kb(of("font"), "bytes"),
    requestsBeforeScroll: downloads.filter((d) => !d.afterScroll).length,
  };
  const heaviest = downloads
    .toSorted((a, b) => b.bytes - a.bytes)
    .slice(0, 5)
    .map((d) => `${Math.round(d.bytes / 1024)} KB ${d.path}`);
  return { measured, heaviest };
}

for (const [path, budget] of Object.entries(budgets)) {
  test(`${path} stays within its performance budget`, async ({ page }) => {
    const { measured, heaviest } = await measure(page, path);

    const rows = (Object.keys(budget) as (keyof Budget)[]).map((key) => ({
      key,
      measured: measured[key],
      budget: budget[key],
      over: measured[key] > budget[key],
    }));
    // Shown in the report, so a failing run says what grew and what's heaviest.
    test.info().annotations.push({
      type: "budget",
      description: rows
        .map(
          (r) => `${r.over ? "✗" : "✓"} ${r.key}: ${r.measured} / ${r.budget}`,
        )
        .concat(["heaviest:", ...heaviest])
        .join("\n"),
    });
    console.log(
      `${path}\n${rows.map((r) => `  ${r.over ? "✗" : "✓"} ${r.key.padEnd(20)} ${String(r.measured).padStart(7)} / ${r.budget}`).join("\n")}\n  heaviest: ${heaviest.join(", ")}`,
    );

    expect(
      rows
        .filter((r) => r.over)
        .map((r) => `${r.key}: ${r.measured} > ${r.budget}`),
    ).toEqual([]);
  });
}
