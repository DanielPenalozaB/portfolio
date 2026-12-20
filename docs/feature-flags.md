# Feature flags

Flags let unfinished features be merged without visitors seeing them. They're in `src/flags.ts`:

| Flag       | What it shows                                                            |
| ---------- | ------------------------------------------------------------------------ |
| `services` | The "Work with me" page (`/services/` and `/es/services/`) and its links |

## Turning one on or off

1. Change it to `true` or `false` in `src/flags.ts`.
2. Open a PR and merge it. The site is rebuilt and Cloudflare's cache is purged, as with any other change.

To undo it, revert that PR.

## Previewing a hidden feature

```bash
FLAGS=services npm run dev
```

Separate several flags with commas. `npm run build:flags` builds the site with every flag on into `dist-flags/`, which `tests/e2e/flags.spec.ts` uses to test hidden features alongside the normal build.

Don't set `FLAGS` in Coolify. The purge workflow recognizes a new version by its source files, so it wouldn't notice the change, and visitors could get old pages for up to 2 hours.

## Adding one

1. Add it to `FLAGS` in `src/flags.ts` as `false`, with a comment saying what it shows, and to `build:flags` in `package.json`.
2. Check `isEnabled("name")` in `.astro` frontmatter. For a whole page, return no paths from `getStaticPaths` while it's off, like `src/pages/[...services].astro`.
3. Test it both on and off in `tests/e2e/flags.spec.ts`.
4. Once the feature has been live for a while, delete the flag and its checks.

Hidden features are left out of the built site, but the repository is public, so a flag is no place for secrets.

## Why there's no flag service

Coolify can run Unleash or Flipt, which switch features without a deploy, for chosen users or a percentage of visitors. This site is static, so using one would mean asking it from each visitor's browser: an extra request, content that appears late, and one more service and database to look after. A deploy takes a few minutes, and nothing here needs to change faster than that. They're worth another look for an app with a server and user accounts.
