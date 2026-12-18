/// <reference types="vitest/config" />
// Astro's Vite config, so tests can import modules that use astro:assets images.
import { getViteConfig } from "astro/config";

export default getViteConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    // Rendering the CV loads fonts and the photo, which can take a few seconds.
    testTimeout: 30_000,
  },
});
