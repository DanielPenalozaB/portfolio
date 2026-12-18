// One social card per case study (in both languages) and per blog post without a cover,
// rendered at build time.
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { renderCard, type CardData } from "../../og/card";

const EYEBROW = { en: "Case study", es: "Caso de estudio" } as const;

const root = process.cwd();

export const getStaticPaths = (async () => {
  const projects = await getCollection("projects");
  const posts = await getCollection("blog");
  return [
    ...projects.map((project) => {
      const [locale, slug] = project.id.split("/") as ["en" | "es", string];
      const { title, description, tags, image } = project.data;
      return {
        params: {
          path: locale === "en" ? `projects/${slug}` : `es/projects/${slug}`,
        },
        props: {
          eyebrow: EYEBROW[locale],
          title,
          description,
          tags,
          // Content paths point at /images/…; the files live in src/assets/images/….
          image: join(root, "src/assets", image),
        } satisfies CardData,
      };
    }),
    // Posts with a cover image share that instead (see BlogPost.astro).
    ...posts
      .filter((post) => !post.data.heroImage)
      .map((post) => {
        const [locale, slug] = post.id.split("/") as ["en" | "es", string];
        return {
          params: {
            path: locale === "en" ? `blog/${slug}` : `es/blog/${slug}`,
          },
          props: {
            eyebrow: "Blog",
            title: post.data.title,
            description: post.data.description,
          } satisfies CardData,
        };
      }),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderCard(props as CardData)), {
    headers: { "Content-Type": "image/jpeg" },
  });
