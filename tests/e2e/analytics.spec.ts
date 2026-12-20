import { expect, test, type Page } from "@playwright/test";
import { ANALYTICS } from "../../src/consts";

const SITE = `https://${ANALYTICS.hostname}`;

interface Sent {
  url: string;
  referrer: string;
  title: string;
  name?: string;
  data?: Record<string, string>;
}

/** Serves the local build under the real hostname, with a stand-in for Umami's script. */
async function openAsProduction(page: Page, baseURL: string) {
  const sent: Sent[] = [];
  await page.exposeFunction("recordSent", (payload: Sent) => {
    sent.push(payload);
  });
  await page.route(`${SITE}/**`, async (route) => {
    const { pathname } = new URL(route.request().url());
    await route.fulfill({
      response: await page.request.get(baseURL + pathname),
    });
  });
  await page.route(ANALYTICS.script, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "window.umami = { track: (change) => window.recordSent(change({})) };",
    }),
  );
  return sent;
}

test("nothing is loaded or sent outside the real site", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(requests.filter((url) => !url.includes("127.0.0.1"))).toEqual([]);
});

test("each page is counted once, Back included and sections not", async ({
  page,
  baseURL,
}) => {
  const sent = await openAsProduction(page, baseURL!);
  const urls = () => sent.map((s) => s.url);

  await page.goto(`${SITE}/blog/?utm_source=test`);
  await expect.poll(urls).toEqual(["/blog/?utm_source=test"]);

  await page.locator("main a[href^='/blog/']").first().click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1].url).toMatch(/^\/blog\/[^/]+\/$/);
  expect(sent[1].referrer).toBe("/blog/?utm_source=test");
  expect(sent[1].title).toBe(await page.title());

  await page.goBack();
  await expect.poll(() => sent.length).toBe(3);
  expect(sent[2].url).toBe("/blog/?utm_source=test");

  await page.evaluate(() => {
    location.hash = "main-content";
  });
  await page.waitForTimeout(500);
  expect(sent).toHaveLength(3);
});

test("a page counts as the same one with and without a final slash", async ({
  page,
  baseURL,
}) => {
  const sent = await openAsProduction(page, baseURL!);
  await page.goto(`${SITE}/es`);
  await expect.poll(() => sent.map((s) => s.url)).toEqual(["/es/"]);

  // Links inside the site have no final slash, and client-side navigation keeps them that way.
  await page.locator("main a[href^='/es/projects/']").first().click();
  await expect.poll(() => sent.length).toBe(2);
  expect(new URL(page.url()).pathname).not.toMatch(/\/$/);
  expect(sent[1].url).toMatch(/^\/es\/projects\/[^/]+\/$/);
  expect(sent[1].referrer).toBe("/es/");
});

test("CV downloads still download, and are counted with outbound links", async ({
  page,
  baseURL,
  context,
}) => {
  const sent = await openAsProduction(page, baseURL!);
  await context.route("https://github.com/**", (route) =>
    route.fulfill({ body: "" }),
  );
  await page.goto(`${SITE}/`);
  await expect.poll(() => sent.length).toBe(1);

  const download = page.waitForEvent("download");
  await page
    .locator("a[download]")
    .evaluate((link: HTMLAnchorElement) => link.click());
  expect((await download).suggestedFilename()).toBe("Daniel_Penaloza_CV.pdf");
  await expect
    .poll(() => sent.at(-1))
    .toMatchObject({
      name: "cv-download",
      url: "/",
      data: { file: "/Daniel_Penaloza_CV.pdf" },
    });

  await page.locator("footer a[href*='github.com']").click();
  await expect
    .poll(() => sent.at(-1))
    .toMatchObject({
      name: "outbound-link",
      data: { url: "github.com/DanielPenalozaB" },
    });
});

test("?analytics=off leaves this browser out, and on brings it back", async ({
  page,
  baseURL,
}) => {
  await openAsProduction(page, baseURL!);
  const disabled = () =>
    page.evaluate(() => localStorage.getItem("umami.disabled"));
  await page.goto(`${SITE}/?analytics=off`);
  expect(await disabled()).toBe("1");
  await page.goto(`${SITE}/?analytics=on`);
  expect(await disabled()).toBeNull();
});
