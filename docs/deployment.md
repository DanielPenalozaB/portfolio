# Deployment and the Cloudflare cache

## What happens on a push to `master`

1. Coolify builds the Docker image and replaces the running container on the VPS.
2. At the same time, the **Purge Cloudflare cache** workflow starts and waits for the new version to go live.
3. Once it's live, the workflow purges Cloudflare's cache and checks that Cloudflare serves the new version.

There's nothing to do by hand unless the workflow fails.

## Why the purge is needed

The Cloudflare cache rule "Cache pages" keeps every page at the edge for 2 hours, and ignores the `no-cache` header nginx sends for HTML. That keeps the site fast far from the server, but without a purge visitors can get the old version for up to 2 hours after a deploy.

The purge has to come **after** the new container is serving. If it runs earlier, Cloudflare fetches the old page again and keeps it for another 2 hours.

## How the workflow knows the new version is live

- `scripts/site-version.mjs` makes a fingerprint of the files that decide what the site serves (`VERSION_INPUTS`).
- The build publishes it at [`/version.txt`](https://danielpenalozab.com/version.txt) (`src/pages/version.txt.ts`).
- `scripts/purge-cloudflare-cache.mjs` computes the same fingerprint from the workflow's checkout and asks the site for its own every 10 seconds, for up to 20 minutes. It adds a new query string each time, which skips Cloudflare's cached copy.
- It wants three matches in a row, because the old container can still answer while Coolify switches over.

A fingerprint is used instead of the commit ID because the Docker build has no `.git` folder, and this way nothing has to be configured in Coolify.

Things to keep in mind:

- A new file or folder that affects the site but sits outside `VERSION_INPUTS` has to be added there.
- Every path in `VERSION_INPUTS` must reach the Docker build, so don't add one to `.dockerignore`.
- If a commit doesn't change the fingerprint (docs, tests or only the `Dockerfile`), the workflow purges right away. That's harmless for docs and tests. After a `Dockerfile`-only change that alters the pages, run the workflow again once Coolify finishes.

## Setup (once)

1. **Create the token.** In Cloudflare, go to My Profile > API Tokens > Create Token > Create Custom Token. Give it one permission, **Zone > Cache Purge > Purge**, and under Zone Resources choose **Include > Specific zone > danielpenalozab.com**. It can then only purge this site's cache.
2. **Copy the zone ID** from the domain's Overview page in Cloudflare.
3. **Add both to GitHub**, in the repository's Settings > Secrets and variables > Actions > New repository secret:

   | Secret                 | Value                   |
   | ---------------------- | ----------------------- |
   | `CLOUDFLARE_API_TOKEN` | The token from step 1   |
   | `CLOUDFLARE_ZONE_ID`   | The zone ID from step 2 |

Never commit the token. If it leaks or expires, roll it in Cloudflare and update the GitHub secret.

## When the workflow fails

The error is shown at the top of the run in GitHub Actions.

| Error                           | What to do                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Add the … repository secrets    | Do the setup above.                                                                                                                              |
| Version … never went live       | Check the deployment in Coolify. Once it's fixed, re-run the workflow. If the deploy did work, compare the two versions with the commands below. |
| Cloudflare refused the purge    | The token is wrong, expired or lacks the Cache Purge permission, or the zone ID is wrong.                                                        |
| Cloudflare still serves … after | Purge by hand.                                                                                                                                   |

**Purge by hand:** in Cloudflare, open the domain, then Caching > Configuration > Purge Everything.

**Run the workflow again:** GitHub > Actions > Purge Cloudflare cache > Run workflow, on `master`.

**Check it yourself:**

```bash
# The version this checkout should produce
node -e 'import("./scripts/site-version.mjs").then((m) => console.log(m.siteVersion()))'

# What the server runs (skips the cache), then what visitors get
curl -s "https://danielpenalozab.com/version.txt?t=$(date +%s)"
curl -s https://danielpenalozab.com/version.txt

# MISS right after a purge, then HIT
curl -sI https://danielpenalozab.com/ | grep -i cf-cache-status
```
