import type { Flag } from "./flags";
import type { TranslationKey } from "./i18n";

interface NavLink {
  href: string;
  labelKey: TranslationKey;
  /** Only shown while this flag is on. */
  flag?: Flag;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/#projects", labelKey: "nav.projects" },
  { href: "/#tnt", labelKey: "nav.tnt" },
  { href: "/#experience", labelKey: "nav.experience" },
  { href: "/#certificates", labelKey: "nav.certificates" },
  // TODO: About page — bio, timeline, interests, contact form
  // { href: "/about", labelKey: "nav.about" },
  { href: "/#thoughts", labelKey: "nav.thoughts" },
  { href: "/services", labelKey: "nav.services", flag: "services" },
];

/** Self-hosted Umami. The website ID is public: it's in every page. See docs/analytics.md. */
export const ANALYTICS = {
  /** Visits are only counted on this hostname, never in development or tests. */
  hostname: "danielpenalozab.com",
  script: "https://stats.danielpenalozab.com/script.js",
  websiteId: "42fdacda-2abd-4319-a45b-4e1429847315",
};
