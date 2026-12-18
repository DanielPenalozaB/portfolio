import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  clip,
  ogImagePath,
  OG_HEIGHT,
  OG_WIDTH,
  renderCard,
} from "../../src/og/card";

describe("ogImagePath", () => {
  it("maps a page to its card", () => {
    expect(ogImagePath("/projects/murmur/")).toBe("/og/projects/murmur.jpg");
    expect(ogImagePath("/es/projects/murmur")).toBe(
      "/og/es/projects/murmur.jpg",
    );
    expect(ogImagePath("/")).toBe("/og/index.jpg");
  });
});

describe("clip", () => {
  it("leaves short text alone", () => {
    expect(clip("Short text.", 50)).toBe("Short text.");
  });
  it("cuts at a word boundary and adds an ellipsis", () => {
    const clipped = clip(
      "A local-first meeting recorder for macOS, with notes.",
      30,
    );
    expect(clipped).toBe("A local-first meeting…");
    expect(clipped.length).toBeLessThanOrEqual(31);
  });
});

describe("renderCard", () => {
  const card = {
    eyebrow: "Case study",
    title: "Peñaloza’s año",
    description: "Text with Spanish characters: á é í ó ú ñ ¿? ¡!",
    tags: ["Astro", "TypeScript"],
  };

  it("renders a 1200×630 JPEG without a cover", async () => {
    const jpeg = await renderCard(card);
    const meta = await sharp(jpeg).metadata();
    expect(meta.format).toBe("jpeg");
    expect([meta.width, meta.height]).toEqual([OG_WIDTH, OG_HEIGHT]);
    expect(jpeg.length).toBeLessThan(150_000);
  });

  it("renders with a cover image", async () => {
    const jpeg = await renderCard({
      ...card,
      image: join(process.cwd(), "src/assets/images/projects/murmur/front.png"),
    });
    const meta = await sharp(jpeg).metadata();
    expect([meta.width, meta.height]).toEqual([OG_WIDTH, OG_HEIGHT]);
    // Crawlers skip heavy images; keep the cards well under LinkedIn's 5 MB and WhatsApp's ~300 KB.
    expect(jpeg.length).toBeLessThan(250_000);
  });
});
