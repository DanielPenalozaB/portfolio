// Ways to reveal the experience descriptions. Temporary: once one is chosen, keep only
// that variant's CSS and remove the switcher.
export const EXPERIENCE_VARIANTS = [
  {
    id: "expand",
    label: "A · Expand in place",
    hint: "Hover or focus a role to open it",
  },
  {
    id: "dim",
    label: "B · Expand + dim others",
    hint: "Like A, the other roles fade",
  },
  {
    id: "float",
    label: "C · Floating card",
    hint: "A card appears, nothing moves",
  },
  {
    id: "click",
    label: "D · Click to expand",
    hint: "A button opens each role",
  },
  { id: "static", label: "E · Always visible", hint: "No interaction" },
] as const;

export type ExperienceVariant = (typeof EXPERIENCE_VARIANTS)[number]["id"];

export const DEFAULT_EXPERIENCE_VARIANT: ExperienceVariant = "dim";
