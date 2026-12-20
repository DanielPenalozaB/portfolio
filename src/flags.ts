/**
 * Features that can be merged before visitors should see them. To publish one, set it to
 * true in a PR. Read flags while the page is being built (.astro frontmatter), never in
 * browser scripts. How it works: docs/feature-flags.md.
 */
export const FLAGS = {
  /** The "Work with me" page for freelance clients, and the links to it. */
  services: false,
};

export type Flag = keyof typeof FLAGS;

/** `FLAGS=services npm run dev` turns a flag on for one run, to preview or test it. */
export function isEnabled(
  flag: Flag,
  override: string | undefined = process.env.FLAGS,
): boolean {
  const forced = (override ?? "").split(",").map((name) => name.trim());
  return FLAGS[flag] || forced.includes(flag);
}
