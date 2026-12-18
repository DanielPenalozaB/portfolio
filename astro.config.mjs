// @ts-check

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
  site: "https://danielpenalozab.com",
  integrations: [mdx(), sitemap(), react()],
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
