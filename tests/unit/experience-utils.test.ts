import { describe, expect, it } from "vitest";
import { formatDuration, totalMonths } from "../../src/utils/experience";
import en from "../../src/i18n/locales/en";
import es from "../../src/i18n/locales/es";

const now = new Date(Date.UTC(2026, 11, 18)); // December 2026

describe("totalMonths", () => {
  it("counts a closed range without its end month", () => {
    expect(totalMonths([{ start: "2024-06", end: "2025-11" }], now)).toBe(17);
  });

  it("runs an open range up to the current month", () => {
    expect(totalMonths([{ start: "2025-11" }], now)).toBe(13);
  });

  it("counts overlapping months once", () => {
    const ranges = [
      { start: "2021-10", end: "2024-06" },
      { start: "2024-01", end: "2024-12" },
    ];
    expect(totalMonths(ranges, now)).toBe(38);
  });

  it("leaves gaps between ranges out", () => {
    const ranges = [
      { start: "2020-01", end: "2020-04" },
      { start: "2020-10", end: "2021-01" },
    ];
    expect(totalMonths(ranges, now)).toBe(6);
  });

  it("returns 0 for no ranges or a range that hasn't started", () => {
    expect(totalMonths([], now)).toBe(0);
    expect(totalMonths([{ start: "2027-03" }], now)).toBe(0);
  });
});

const words = (t: Record<string, string>) => ({
  year: t["experience.year"],
  years: t["experience.years"],
  month: t["experience.month"],
  months: t["experience.months"],
  and: t["experience.and"],
});

describe("formatDuration", () => {
  it("formats years and months in English", () => {
    expect(formatDuration(62, words(en))).toBe("5 years & 2 months");
    expect(formatDuration(13, words(en))).toBe("1 year & 1 month");
  });

  it("drops the part that is zero", () => {
    expect(formatDuration(24, words(en))).toBe("2 years");
    expect(formatDuration(3, words(en))).toBe("3 months");
  });

  it("still says something for zero months", () => {
    expect(formatDuration(0, words(en))).toBe("0 months");
  });

  it("uses the Spanish words", () => {
    expect(formatDuration(62, words(es))).toBe("5 años y 2 meses");
    expect(formatDuration(1, words(es))).toBe("1 mes");
  });
});
