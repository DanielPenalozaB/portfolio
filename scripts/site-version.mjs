// @ts-check
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Everything that decides what the site serves. The Dockerfile is left out because Coolify
 * may add build arguments to it, which would make the server's version differ from CI's.
 */
export const VERSION_INPUTS = [
  "astro.config.mjs",
  "nginx",
  "package-lock.json",
  "package.json",
  "public",
  "scripts/site-version.mjs",
  "src",
  "tsconfig.json",
];

/** @param {string} root @param {string} path @returns {string[]} */
function listFiles(root, path) {
  if (!statSync(join(root, path)).isDirectory()) return [path];
  return readdirSync(join(root, path))
    .filter((name) => name !== ".DS_Store")
    .flatMap((name) => listFiles(root, `${path}/${name}`));
}

/**
 * Fingerprint of the site's source, the same wherever it's computed from the same files.
 * The build publishes it at /version.txt and the purge job compares against it.
 * @param {string} [root]
 */
export function siteVersion(root = process.cwd()) {
  const hash = createHash("sha256");
  const files = VERSION_INPUTS.flatMap((path) => listFiles(root, path)).sort();
  for (const file of files) {
    const content = readFileSync(join(root, file));
    hash.update(`${file}\0${content.length}\0`).update(content);
  }
  return hash.digest("hex").slice(0, 16);
}
