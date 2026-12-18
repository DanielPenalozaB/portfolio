import rss from "@astrojs/rss";
import { useTranslations, defaultLocale } from "../i18n";
import { getPosts, postPath } from "../utils/posts";

export async function GET(context) {
  const t = useTranslations(defaultLocale);
  const posts = await getPosts(defaultLocale);
  return rss({
    title: t("site.title"),
    description: t("site.description"),
    site: context.site,
    items: posts.map((post) => ({
      ...post.data,
      link: postPath(post, defaultLocale),
    })),
  });
}
