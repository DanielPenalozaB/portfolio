import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";

/** Every page path in the built sitemap, e.g. "/", "/es/projects/murmur/". */
export function sitemapPaths(): string[] {
  const xml = readFileSync("dist/sitemap-0.xml", "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname,
  );
}

/** Collects console errors and failed requests so a test can assert there were none. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`page: ${err.message}`));
  page.on("response", (res) => {
    if (res.status() >= 400 && new URL(res.url()).hostname === "127.0.0.1")
      errors.push(`${res.status()}: ${res.url()}`);
  });
  return errors;
}

/** Start a page in a theme without waiting for the toggle. */
export async function useTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
}
