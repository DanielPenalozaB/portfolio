// Renders the CV to PDF bytes. Called by the Daniel_Penaloza_CV.pdf endpoints, which Astro
// runs once at build time (static output), so the PDF always matches experience.ts.
import { createElement, type ReactElement } from "react";
import { createRequire } from "node:module";
import { join } from "node:path";
import { Font, renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import sharp from "sharp";
import type { Locale } from "../i18n";
import { CvDocument } from "./CvDocument";

const require = createRequire(import.meta.url);
// react-pdf reads TTF/WOFF, not the site's WOFF2 files, so the same families come from Fontsource.
const font = (pkg: string, file: string) =>
  require.resolve(`${pkg}/files/${file}`);

Font.register({
  family: "DM Sans",
  fonts: [400, 500, 600, 700].map((fontWeight) => ({
    src: font("@fontsource/dm-sans", `dm-sans-latin-${fontWeight}-normal.woff`),
    fontWeight,
  })),
});
Font.register({
  family: "DM Serif Display",
  src: font(
    "@fontsource/dm-serif-display",
    "dm-serif-display-latin-400-normal.woff",
  ),
});
// Don't hyphenate words across lines.
Font.registerHyphenationCallback((word) => [word]);

let photo: Promise<Buffer> | undefined;
function getPhoto() {
  // The same picture as the site, downscaled so the PDF stays small.
  photo ??= sharp(join(process.cwd(), "src/assets/images/profile.png"))
    .resize(320, 320)
    .jpeg({ quality: 82 })
    .toBuffer();
  return photo;
}

export async function renderCv(locale: Locale): Promise<ArrayBuffer> {
  // CvDocument renders a <Document>, which is what renderToBuffer needs.
  const document = createElement(CvDocument, {
    locale,
    photo: await getPhoto(),
  }) as unknown as ReactElement<DocumentProps>;
  const buffer = await renderToBuffer(document);
  return Uint8Array.from(buffer).buffer;
}
