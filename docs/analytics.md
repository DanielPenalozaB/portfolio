# Analytics

The site counts visits with [Umami](https://umami.is), self-hosted in Coolify at [stats.danielpenalozab.com](https://stats.danielpenalozab.com). It uses no cookies, and the data stays on the same server as the site.

## What is counted

| What           | Event           | Details sent                                                            |
| -------------- | --------------- | ----------------------------------------------------------------------- |
| Page views     | (page view)     | Path and query string, title, previous page or referring site           |
| CV downloads   | `cv-download`   | Which file (English or Spanish)                                         |
| Outbound links | `outbound-link` | Where the link goes, such as a project's repository, GitHub or LinkedIn |

Umami adds the browser, device, screen size, language and country. Links shared with `?utm_source=…` show up under UTM in Umami, which tells you where a visit came from when the referrer doesn't.

Browsers that send Do Not Track are left out, and many ad blockers stop the script, so the numbers run a bit low.

## Leaving your own visits out

Open this once in each browser you use, phone included:

- <https://danielpenalozab.com/?analytics=off> stops counting that browser.
- <https://danielpenalozab.com/?analytics=on> counts it again.

It's remembered in the browser's local storage, so clearing the site's data undoes it.

## How it works

- `src/components/Analytics.astro`, included in `Layout.astro`, does everything. The address and website ID are in `ANALYTICS` in `src/consts.ts`. The website ID is public, not a secret.
- It only runs on `danielpenalozab.com`. Development, tests and CI load and send nothing.
- Umami's automatic tracking is turned off (`data-auto-track="false"`) because it doesn't fit this site:
  - It misses Back navigations, since it only watches `pushState` and `replaceState`.
  - It counts `/#projects` and the other sections as separate pages.
  - Its click tracking (`data-umami-event`) cancels the click on same-tab links, so the CV would open in the tab instead of downloading.
- Page views are sent on `astro:page-load`, which fires on the first load and after every client-side navigation. Paths always end in a slash, so `/es` and `/es/` count as one page.
- `tests/e2e/analytics.spec.ts` serves the build under the real hostname with a stand-in for Umami, and checks all of the above.

## When no visits show up

1. Open `https://stats.danielpenalozab.com/api/heartbeat`. It should answer `{"ok":true}`. If not, check the Umami service in Coolify.
2. Use a browser without an ad blocker or Do Not Track, and open the site with `?analytics=on`.
3. In the browser's network tab, look for `script.js` and then a `send` request for each page.
4. Check that the website ID in `src/consts.ts` matches the one in Umami.

If Umami is down, the site works as usual and those visits aren't counted.
