import { siteVersion } from "../../scripts/site-version.mjs";

/** Lets the purge job see which version is live. See docs/deployment.md. */
export const GET = () =>
  new Response(`${siteVersion()}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
