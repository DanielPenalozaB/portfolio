import { expect, test } from "@playwright/test";

for (const [home, pdf] of [
  ["/", "/Daniel_Penaloza_CV.pdf"],
  ["/es/", "/es/Daniel_Penaloza_CV.pdf"],
]) {
  test(`${home} links to its CV, and it is a PDF`, async ({
    page,
    request,
  }) => {
    await page.goto(home);
    const link = page.locator("a[download]");
    await expect(link).toHaveAttribute("href", pdf);
    await expect(link).toHaveAttribute("download", "Daniel_Penaloza_CV.pdf");

    const res = await request.get(pdf);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
    const body = await res.body();
    expect(body.subarray(0, 5).toString()).toBe("%PDF-");
  });
}

test("the English and Spanish CVs differ", async ({ request }) => {
  const en = await (await request.get("/Daniel_Penaloza_CV.pdf")).body();
  const es = await (await request.get("/es/Daniel_Penaloza_CV.pdf")).body();
  expect(en.equals(es)).toBe(false);
});
