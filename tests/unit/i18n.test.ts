import { describe, expect, it } from "vitest";
import {
  getLocaleFromUrl,
  getLocalizedPath,
  languages,
  useTranslations,
} from "../../src/i18n";

const url = (path: string) => new URL(path, "https://danielpenalozab.com");

describe("getLocaleFromUrl", () => {
  it("reads the locale from the first path segment", () => {
    expect(getLocaleFromUrl(url("/es/"))).toBe("es");
    expect(getLocaleFromUrl(url("/es/projects/murmur"))).toBe("es");
  });

  it("falls back to English", () => {
    expect(getLocaleFromUrl(url("/"))).toBe("en");
    expect(getLocaleFromUrl(url("/projects/murmur"))).toBe("en");
    expect(getLocaleFromUrl(url("/esports"))).toBe("en");
  });
});

describe("getLocalizedPath", () => {
  it("builds Spanish paths", () => {
    expect(getLocalizedPath("/", "es")).toBe("/es/");
    expect(getLocalizedPath("/projects/murmur", "es")).toBe(
      "/es/projects/murmur",
    );
  });

  it("strips the locale for English", () => {
    expect(getLocalizedPath("/es/projects/murmur", "en")).toBe(
      "/projects/murmur",
    );
    expect(getLocalizedPath("/es", "en")).toBe("/");
  });

  it("switches between locales without doubling the prefix", () => {
    expect(getLocalizedPath("/es/blog", "es")).toBe("/es/blog");
  });
});

describe("useTranslations", () => {
  it("returns the string for the locale", () => {
    expect(useTranslations("es")("nav.projects")).toBe("Proyectos");
    expect(useTranslations("en")("nav.projects")).toBe("Projects");
  });
});

describe("locale files", () => {
  const en = languages.en as Record<string, string>;
  const es = languages.es as Record<string, string>;

  it("have the same keys", () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });

  it("have no empty strings", () => {
    for (const [locale, strings] of Object.entries({ en, es })) {
      for (const [key, value] of Object.entries(strings)) {
        expect(value.trim(), `${locale}: ${key}`).not.toBe("");
      }
    }
  });

  it("keep the same {placeholders} in both languages", () => {
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(en)) {
      expect(placeholders(es[key]), key).toEqual(placeholders(en[key]));
    }
  });
});
