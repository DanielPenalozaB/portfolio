import { describe, expect, it } from "vitest";
import { renderCv } from "../../src/cv/render";

const text = (bytes: ArrayBuffer) => Buffer.from(bytes).toString("latin1");

describe("renderCv", () => {
  for (const locale of ["en", "es"] as const) {
    it(`renders a ${locale} PDF of one to three pages`, async () => {
      const pdf = await renderCv(locale);
      const raw = text(pdf);
      expect(raw.startsWith("%PDF-")).toBe(true);
      expect(raw.trimEnd().endsWith("%%EOF")).toBe(true);
      const pages = raw.match(/\/Type \/Page\b/g)?.length ?? 0;
      expect(pages).toBeGreaterThanOrEqual(1);
      expect(pages).toBeLessThanOrEqual(3);
      // The photo is downscaled, so the whole file stays small.
      expect(pdf.byteLength).toBeLessThan(400_000);
    });
  }

  it("embeds the site's fonts", async () => {
    const raw = text(await renderCv("en"));
    expect(raw).toMatch(/DMSans/);
    expect(raw).toMatch(/DMSerifDisplay/);
  });
});
