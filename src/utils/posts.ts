import { getCollection, type CollectionEntry } from "astro:content";
import { getLocalizedPath, type Locale } from "../i18n";

export type Post = CollectionEntry<"blog">;

/** Post ids are "<locale>/<slug>"; a post and its translation share the slug. */
export const postSlug = (post: Post) => post.id.slice(post.id.indexOf("/") + 1);

/** The posts written in one language, newest first. */
export async function getPosts(locale: Locale): Promise<Post[]> {
  const posts = await getCollection("blog", ({ id }) =>
    id.startsWith(`${locale}/`),
  );
  return posts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

export const postPath = (post: Post, locale: Locale) =>
  getLocalizedPath(`/blog/${postSlug(post)}/`, locale);

/** Static paths for a language's posts, noting which ones exist in the other language. */
export async function getPostPaths(locale: Locale) {
  const translated = new Set(
    (await getPosts(locale === "en" ? "es" : "en")).map(postSlug),
  );
  return (await getPosts(locale)).map((post) => ({
    params: { slug: postSlug(post) },
    props: { post, hasTranslation: translated.has(postSlug(post)) },
  }));
}
