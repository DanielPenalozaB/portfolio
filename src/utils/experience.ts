// Month arithmetic on "YYYY-MM" strings, shared by the build and the browser script that
// keeps the total current between deploys.

export interface MonthRange {
  start: string;
  end?: string;
}

const toIndex = (ym: string) => {
  const [year, month] = ym.split("-").map(Number);
  return year * 12 + (month - 1);
};

/** Months covered by the ranges, counting overlaps once. Open ranges run to `now`. */
export function totalMonths(ranges: MonthRange[], now = new Date()): number {
  const current = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const covered = new Set<number>();
  for (const { start, end } of ranges) {
    const to = end ? toIndex(end) : current;
    for (let m = toIndex(start); m < to; m++) covered.add(m);
  }
  return covered.size;
}

export interface DurationWords {
  year: string;
  years: string;
  month: string;
  months: string;
  and: string;
}

/** "5 years & 2 months", "1 year", "3 months" (words come from the locale files). */
export function formatDuration(months: number, words: DurationWords): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts: string[] = [];
  if (y) parts.push(`${y} ${y === 1 ? words.year : words.years}`);
  if (m || !y) parts.push(`${m} ${m === 1 ? words.month : words.months}`);
  return parts.join(` ${words.and} `);
}
