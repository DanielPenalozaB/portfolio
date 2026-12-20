# Daniel Penaloza — Portfolio

Personal portfolio designed in Figma and built with Astro. Features orbital skill animations, bilingual content (EN/ES), dark mode, interactive dot grid, GSAP-powered transitions, View Transitions API, and project case studies.

**Live:** [danielpenalozab.com](https://danielpenalozab.com)

## Tech Stack

- **Astro** — Static site generation with island architecture
- **React** — One island: the WebGL light rays in the Projects section, loaded when it scrolls into view
- **TailwindCSS v4** — Utility-first styling with custom dark mode variant
- **GSAP** — Orbital animations, profile card tilt, scroll reveals
- **TypeScript** — Type safety across components and i18n
- **Nginx** — Production server with gzip and immutable asset caching
- **Docker** — Multi-stage build for deployment via Coolify

## Features

- Orbital skill animation with per-ring hover deceleration
- Interactive dot grid canvas with cursor proximity reactions (a plain script, so the homepage loads no React)
- Class-based dark mode with FOUC prevention; the dot grid redraws on theme changes via MutationObserver
- Experience section that opens on hover or keyboard focus (touch toggle, Escape to dismiss), with a project timeline and the total experience computed from the dates
- Full i18n (English/Spanish) with type-safe translation keys
- Content collections for projects and blog posts with Zod schema validation
- View Transitions API with morph animations between project cards and detail pages
- Scroll-triggered reveal animations with `prefers-reduced-motion` respect
- Tool & technology grid with blur-on-hover sibling effect
- Project detail pages with rich markdown case studies
- Responsive design with mobile navigation and touch interactions
- SEO optimized with OpenGraph, JSON-LD, canonical URLs, sitemap, and RSS
- CV generated as a PDF at build time (English and Spanish) from the same data as the Experience section (`src/data/experience.ts`, `src/data/cv.ts`, rendered by `src/cv`)
- A social card (Open Graph image) for each case study in both languages, generated at build time with Satori and sharp (`src/og`, served from `/og/…`), so shared links show the right project

## Project Structure

```
src/
├── components/      # Astro components and the React light rays island
├── cv/              # CV document rendered to PDF at build time
├── og/              # Social cards rendered to JPEG at build time
├── content/
│   ├── blog/        # Blog posts, in en/ and es/ (same file name in both); MDX with the charts and diagrams in components/viz
│   └── projects/
│       ├── en/      # English project content
│       └── es/      # Spanish project content
├── data/            # Typed data: experience, certificates, CV details, tools, orbits
├── i18n/
│   ├── locales/     # en.ts, es.ts translation files
│   └── index.ts     # getLocaleFromUrl, useTranslations, getLocalizedPath
├── layouts/         # Layout, BlogPost, ProjectDetail
├── pages/           # File-based routing with locale prefixes
└── styles/          # Global CSS with Tailwind directives
```

## Getting Started

```bash
npm install
npm run dev
```

Open [localhost:4321](http://localhost:4321).

## Commands

| Command                      | Action                                                            |
| ---------------------------- | ----------------------------------------------------------------- |
| `npm install`                | Install dependencies                                              |
| `npm run dev`                | Start dev server at `localhost:4321`                              |
| `npm run build`              | Build production site to `./dist/`                                |
| `npm run build:flags`        | Build with the hidden features on, to `./dist-flags/`             |
| `npm run preview`            | Preview production build locally                                  |
| `npm run check`              | Run type checking (also runs in CI with the build)                |
| `npm run format`             | Format the codebase with Prettier                                 |
| `npm run format:check`       | Check formatting without writing (runs in CI)                     |
| `npm test`                   | Unit tests (Vitest)                                               |
| `npm run test:e2e`           | End-to-end tests (run `build` and `build:flags` first)            |
| `npm run test:visual:docker` | Visual snapshots, in the Playwright Linux container (build first) |
| `npm run test:visual:update` | Re-create the snapshots after a deliberate design change          |

## Tests

- **Unit** (`tests/unit`, Vitest): the experience month maths, i18n helpers and locale parity, the data behind the site and the CV (dates, translations, icons, matching case studies), and the CV PDF renderer.
- **End-to-end** (`tests/e2e`, Playwright): runs against the production build on a desktop and a touch phone. It checks every page in the sitemap (status, `lang`, one `h1`, no console errors), internal links, the 404 page, WCAG 2.2 AA with axe in light and dark mode, the Experience hover/keyboard/touch behaviour, navigation, theme, the CV downloads and the hero dot grid returning to rest.
- **Performance budget** (`tests/e2e/budget.spec.ts`): the homepage, a case study and the blog post must stay under set sizes for JavaScript (before and after scrolling), HTML, CSS, images, fonts and request count. Sizes don't vary between runs like Lighthouse scores do, so a PR that makes a page heavier fails. Raise a limit on purpose in the PR that needs it.

- **Visual snapshots** (`tests/visual`): pictures of every homepage section, a case study and a blog post in each language and the 404 page, in light and dark, on desktop and a phone (54 images). Fonts render differently on each OS, so the snapshots are made and compared only in the official Playwright Linux image, locally through Docker and in CI as a container job. The clock is frozen and the canvases hidden, so runs match pixel for pixel. After a deliberate design change, run `npm run build` and `npm run test:visual:update`, look at the new images and commit them with the change.

Run `npx playwright install chromium` once before the first end-to-end run.

## Continuous integration

Every pull request runs:

- **CI**: Prettier check, `astro check` and a production build; unit and end-to-end tests; `npm audit --audit-level=high` plus `npm audit signatures`; and a Docker image build.
- **PR title**: the title must be a Conventional Commit, because PRs are squash-merged.

Dependabot opens grouped weekly npm updates (Astro, React, Tailwind and Prettier move together) and monthly updates for GitHub Actions and the Docker base images.

## Deployment

The site deploys as a Docker container via Coolify.

```bash
docker build -t portfolio .
docker run -p 8080:8080 portfolio
```

The multi-stage Dockerfile builds with Node 22 and serves with Nginx Alpine. Static assets under `/_astro/` are cached with immutable headers for 1 year.

Cloudflare caches the pages in front of the server. After each push to `master`, the **Purge Cloudflare cache** workflow waits for the new version to go live and then empties that cache. How it works, the secrets it needs and what to do when it fails: [docs/deployment.md](docs/deployment.md).

Visits are counted with a self-hosted, cookieless Umami. What it counts, how to leave your own visits out and what to check when nothing shows up: [docs/analytics.md](docs/analytics.md).

Unfinished features are merged behind flags in `src/flags.ts`. How to preview, publish or add one: [docs/feature-flags.md](docs/feature-flags.md).

## License

MIT
