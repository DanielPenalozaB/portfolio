// Renders the social card (Open Graph image) for a case study or blog post. The
// /og/[...path].jpg endpoint calls it once per page at build time, so every link
// shared on LinkedIn, Slack or WhatsApp shows that page's own title and picture.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import satori from "satori";
import sharp from "sharp";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface CardData {
  /** Small caps line above the title, e.g. "Case study". */
  eyebrow: string;
  title: string;
  description: string;
  tags?: string[];
  /** Absolute path of the cover image shown on the right. */
  image?: string;
}

const require = createRequire(import.meta.url);
const fontFile = (pkg: string, file: string) =>
  readFile(require.resolve(`${pkg}/files/${file}`));

let fonts: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined;
function getFonts() {
  // Satori reads TTF/OTF/WOFF, not the site's WOFF2 files, so the families come from Fontsource.
  fonts ??= Promise.all([
    fontFile("@fontsource/dm-sans", "dm-sans-latin-400-normal.woff"),
    fontFile("@fontsource/dm-sans", "dm-sans-latin-600-normal.woff"),
    fontFile(
      "@fontsource/dm-serif-display",
      "dm-serif-display-latin-400-normal.woff",
    ),
  ]).then(([regular, semibold, serif]) => [
    { name: "DM Sans", data: regular, weight: 400, style: "normal" },
    { name: "DM Sans", data: semibold, weight: 600, style: "normal" },
    { name: "DM Serif Display", data: serif, weight: 400, style: "normal" },
  ]);
  return fonts;
}

/** Cuts text at a word boundary so it fits in a few lines. */
export function clip(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}

const COVER = { left: 660, top: 86, width: 620, height: 458 };

async function coverDataUri(file: string) {
  const jpeg = await sharp(file)
    .resize(COVER.width * 2, COVER.height * 2, {
      fit: "cover",
      position: "left",
    })
    .jpeg({ quality: 82 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

const colors = {
  bg: "#1c1917",
  dot: "#2e2926",
  text: "#f5f5f4",
  muted: "#a8a29e",
  accent: "#8fb3b9",
  border: "#44403c",
};

export async function renderCard(card: CardData) {
  const cover = card.image ? await coverDataUri(card.image) : undefined;
  const textWidth = cover ? 540 : 1000;
  const titleSize = cover ? (card.title.length > 40 ? 54 : 72) : 84;

  const svg = await satori(
    <div
      style={{
        width: OG_WIDTH,
        height: OG_HEIGHT,
        display: "flex",
        position: "relative",
        fontFamily: "DM Sans",
        color: colors.text,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 64,
          bottom: 56,
          width: textWidth,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: 2.6,
            textTransform: "uppercase",
            color: colors.accent,
          }}
        >
          {card.eyebrow}
        </div>
        <div
          style={{
            marginTop: 20,
            fontFamily: "DM Serif Display",
            fontSize: titleSize,
            lineHeight: 1.05,
          }}
        >
          {card.title}
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: cover ? 25 : 30,
            lineHeight: 1.4,
            color: colors.muted,
          }}
        >
          {clip(card.description, cover ? 150 : 220)}
        </div>
        {card.tags?.length ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 26,
            }}
          >
            {card.tags.slice(0, 4).map((tag) => (
              <div
                key={tag}
                style={{
                  border: `1.5px solid ${colors.border}`,
                  borderRadius: 999,
                  padding: "6px 16px",
                  fontSize: 19,
                  color: "#d6d3d1",
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        ) : null}
        <div
          style={{
            marginTop: "auto",
            fontSize: 20,
            fontWeight: 600,
            color: colors.muted,
          }}
        >
          danielpenalozab.com
        </div>
      </div>
      {cover ? (
        <img
          src={cover}
          width={COVER.width}
          height={COVER.height}
          style={{
            position: "absolute",
            left: COVER.left,
            top: COVER.top,
            borderRadius: 20,
            border: `1px solid ${colors.border}`,
          }}
        />
      ) : null}
    </div>,
    { width: OG_WIDTH, height: OG_HEIGHT, fonts: await getFonts() },
  );

  // Satori can't repeat a gradient, so the site's dot grid is drawn underneath with sharp.
  const background = `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}">
    <defs><pattern id="d" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="13" cy="13" r="2" fill="${colors.dot}"/></pattern></defs>
    <rect width="100%" height="100%" fill="${colors.bg}"/>
    <rect width="100%" height="100%" fill="url(#d)"/></svg>`;
  return sharp(Buffer.from(background))
    .composite([{ input: Buffer.from(svg) }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

/** Where a page's card is served: /projects/murmur/ → /og/projects/murmur.jpg. */
export function ogImagePath(pathname: string) {
  const path = pathname.replace(/^\/|\/$/g, "");
  return `/og/${path || "index"}.jpg`;
}
