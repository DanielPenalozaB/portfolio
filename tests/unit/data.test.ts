// Checks on the hand-written data that feeds the site and the CV, so a typo in a date,
// a missing translation or a renamed icon fails CI instead of shipping.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CERTIFICATES } from "../../src/data/certificates";
import {
  CV_EDUCATION,
  CV_LABELS,
  CV_LANGUAGES,
  CV_PROFILE,
  CV_SKILLS,
} from "../../src/data/cv";
import { EXPERIENCE } from "../../src/data/experience";
import { ORBIT_RINGS } from "../../src/data/orbits";
import { TOOLS } from "../../src/data/tools";

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;
const locales = ["en", "es"] as const;
const publicFile = (path: string) => existsSync(join("public", path));

describe("experience", () => {
  it("lists roles from newest to oldest without overlaps", () => {
    for (let i = 1; i < EXPERIENCE.length; i++) {
      const newer = EXPERIENCE[i - 1];
      const older = EXPERIENCE[i];
      expect(older.end, `${older.company} has an end date`).toBeDefined();
      expect(
        older.end! <= newer.start,
        `${older.company} ends before ${newer.company}`,
      ).toBe(true);
    }
  });

  it("uses valid YYYY-MM dates with the start before the end", () => {
    for (const entry of EXPERIENCE) {
      for (const item of [entry, ...(entry.projects ?? [])]) {
        expect(item.start).toMatch(YM);
        if (item.end) {
          expect(item.end).toMatch(YM);
          expect(item.start < item.end).toBe(true);
        }
      }
    }
  });

  it("has every text in both languages", () => {
    for (const entry of EXPERIENCE) {
      for (const item of [entry, ...(entry.projects ?? [])]) {
        for (const locale of locales) {
          expect(
            item.description[locale]?.trim(),
            `${locale} description`,
          ).toBeTruthy();
        }
        if (item.highlights) {
          expect(item.highlights.es.length).toBe(item.highlights.en.length);
          expect(item.highlights.en.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("keeps client projects inside the role, newest first and back to back", () => {
    for (const entry of EXPERIENCE) {
      const projects = entry.projects ?? [];
      projects.forEach((project, i) => {
        expect(project.start >= entry.start).toBe(true);
        if (entry.end)
          expect((project.end ?? entry.end) <= entry.end).toBe(true);
        if (i > 0) expect(projects[i].end).toBe(projects[i - 1].start);
      });
    }
  });

  it("points to logos that exist", () => {
    for (const entry of EXPERIENCE) {
      expect(publicFile(entry.logo), entry.logo).toBe(true);
      expect(entry.companyUrl).toMatch(/^https:\/\//);
    }
  });
});

describe("certificates", () => {
  it("have unique names, an issuer and an https credential link", () => {
    const names = CERTIFICATES.map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
    for (const cert of CERTIFICATES) {
      expect(cert.issuer.trim()).toBeTruthy();
      expect(cert.image.width).toBeGreaterThan(0);
      if (cert.url) expect(cert.url).toMatch(/^https:\/\//);
    }
  });
});

describe("CV data", () => {
  it("has the {years} placeholder in both summaries", () => {
    for (const locale of locales) {
      expect(CV_PROFILE.summary[locale]).toContain("{years}");
    }
  });

  it("links over https", () => {
    for (const link of CV_PROFILE.links)
      expect(link.url).toMatch(/^https:\/\//);
    for (const school of CV_EDUCATION)
      expect(school.url).toMatch(/^https:\/\//);
  });

  it("has education with valid dates and matching details", () => {
    for (const school of CV_EDUCATION) {
      expect(school.start).toMatch(YM);
      expect(school.end).toMatch(YM);
      expect(school.start < school.end).toBe(true);
      expect(school.details.es.length).toBe(school.details.en.length);
    }
  });

  it("translates every label, language and skill group", () => {
    expect(Object.keys(CV_LABELS.es).sort()).toEqual(
      Object.keys(CV_LABELS.en).sort(),
    );
    const localized = [
      ...CV_LANGUAGES.flatMap((l) => [l.name, l.level]),
      ...CV_SKILLS.map((s) => s.group),
    ] as Record<string, string>[];
    for (const value of localized) {
      for (const locale of locales) expect(value[locale]?.trim()).toBeTruthy();
    }
  });
});

describe("icons", () => {
  it("exist for every tool and orbit item", () => {
    const icons = [
      ...TOOLS.map((t) => t.icon),
      ...ORBIT_RINGS.flatMap((ring) => ring.items.map((i) => i.icon)),
    ];
    for (const icon of icons) expect(publicFile(icon), icon).toBe(true);
  });
});

describe("project case studies", () => {
  const dir = (locale: string) => join("src/content/projects", locale);
  const frontmatter = (locale: string, file: string) => {
    const text = readFileSync(join(dir(locale), file), "utf8");
    const block = text.split("---")[1];
    const field = (name: string) =>
      block.match(new RegExp(`^${name}: (.+)$`, "m"))?.[1].trim();
    return {
      order: field("order"),
      // Tags can be translated (Gamification, Gamificación), so only their count must match.
      tags: field("tags")?.split(",").length,
      repo: field("repo"),
      image: field("image"),
    };
  };

  it("exist in both languages with the same order, image, tag count and repository", () => {
    const en = readdirSync(dir("en")).sort();
    expect(readdirSync(dir("es")).sort()).toEqual(en);
    for (const file of en) {
      expect(frontmatter("es", file), file).toEqual(frontmatter("en", file));
    }
  });

  it("use unique display orders", () => {
    const orders = readdirSync(dir("en")).map(
      (f) => frontmatter("en", f).order,
    );
    expect(new Set(orders).size).toBe(orders.length);
  });
});
