// @ts-check

import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

import react from "@astrojs/react";

/**
 * GitHub-style task lists ("- [ ] item") render disabled checkboxes with no label, which
 * screen readers announce as unlabeled form fields. The case studies use them for plans,
 * so render them as plain list items instead.
 */
const plainTaskLists = {
  name: "plain-task-lists",
  element: [
    {
      filter: ["input"],
      /** @type {(node: any, ctx: any) => void} */
      visit(node, ctx) {
        if (node.properties?.type === "checkbox") ctx.removeNode(node);
      },
    },
    {
      filter: ["li", "ul"],
      /** @type {(node: any, ctx: any) => void} */
      visit(node, ctx) {
        const classes = node.properties?.className;
        if (!Array.isArray(classes)) return;
        const kept = classes.filter(
          (/** @type {string} */ c) =>
            c !== "task-list-item" && c !== "contains-task-list",
        );
        if (kept.length !== classes.length)
          ctx.setProperty(node, "className", kept.length ? kept : null);
      },
    },
  ],
};

// https://astro.build/config
export default defineConfig({
  site: "https://danielpenalozab.com",
  integrations: [mdx(), sitemap(), react()],
  markdown: {
    processor: satteri({ hastPlugins: [plainTaskLists] }),
    // github-dark's comments (#6A737D) are 3:1 on its background; this one keeps them at 4.5:1+.
    shikiConfig: { theme: "github-dark-default" },
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    // Inline all CSS so the first paint doesn't wait on a separate stylesheet request.
    // This costs ~15 KB (gzip) per page and the CSS can't be cached across pages, but
    // the render-blocking request was what held back Speed Index on mobile.
    inlineStylesheets: "always",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
