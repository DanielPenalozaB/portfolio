// @ts-check
// Waits until the server runs this checkout's version, then purges Cloudflare's cache.
// Run by .github/workflows/purge-cache.yml; explained in docs/deployment.md.
import { setTimeout as sleep } from "node:timers/promises";
import { siteVersion } from "./site-version.mjs";

const SITE = process.env.SITE_URL ?? "https://danielpenalozab.com";
const API =
  process.env.CLOUDFLARE_API_URL ?? "https://api.cloudflare.com/client/v4";
const POLL_MS = Number(process.env.POLL_MS ?? 10_000);
const DEPLOY_TIMEOUT_MS = Number(process.env.DEPLOY_TIMEOUT_MS ?? 20 * 60_000);
// Several matches in a row, because the old container can still answer during the switch.
const MATCHES_NEEDED = 3;

const token = process.env.CLOUDFLARE_API_TOKEN;
const zone = process.env.CLOUDFLARE_ZONE_ID;

/** @param {string} message @returns {never} */
function fail(message) {
  console.error(`::error title=Cloudflare purge::${message}`);
  process.exit(1);
}

/** @param {string} url @returns {Promise<string>} the version, or why there isn't one */
async function readVersion(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    return res.ok ? (await res.text()).trim() : `HTTP ${res.status}`;
  } catch (error) {
    return `no response (${error})`;
  }
}

if (!token || !zone)
  fail(
    "Add the CLOUDFLARE_API_TOKEN and CLOUDFLARE_ZONE_ID repository secrets (docs/deployment.md).",
  );

const expected = siteVersion();
console.log(`Waiting for ${SITE} to serve version ${expected}`);

const deadline = Date.now() + DEPLOY_TIMEOUT_MS;
for (let matches = 0; matches < MATCHES_NEEDED;) {
  if (Date.now() > deadline)
    fail(
      `Version ${expected} never went live, so nothing was purged. Check the deployment in Coolify.`,
    );
  // A new query string each time skips Cloudflare's cached copy and reaches the server.
  const live = await readVersion(`${SITE}/version.txt?t=${Date.now()}`);
  matches = live === expected ? matches + 1 : 0;
  console.log(`live: ${live} (${matches}/${MATCHES_NEEDED})`);
  if (matches < MATCHES_NEEDED) await sleep(POLL_MS);
}

const res = await fetch(`${API}/zones/${zone}/purge_cache`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ purge_everything: true }),
  signal: AbortSignal.timeout(30_000),
});
const body = await res.json().catch(() => null);
if (!res.ok || !body?.success)
  fail(
    `Cloudflare refused the purge (HTTP ${res.status}): ${JSON.stringify(body?.errors ?? null)}`,
  );
console.log("Cache purged");

// Without a query string this is the cached URL, the same way visitors get their pages.
let cached = "";
for (let attempt = 0; attempt < 6; attempt++) {
  cached = await readVersion(`${SITE}/version.txt`);
  if (cached === expected) {
    console.log(`Cloudflare now serves version ${expected}`);
    process.exit(0);
  }
  await sleep(POLL_MS);
}
fail(
  `Cloudflare still serves "${cached}" after the purge. Purge it by hand (docs/deployment.md).`,
);
