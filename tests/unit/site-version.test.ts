import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { siteVersion, VERSION_INPUTS } from "../../scripts/site-version.mjs";

describe("siteVersion", () => {
  let copy: string;
  beforeEach(() => {
    copy = mkdtempSync(join(tmpdir(), "site-version-"));
    for (const path of VERSION_INPUTS)
      cpSync(path, join(copy, path), { recursive: true });
  });
  afterEach(() => rmSync(copy, { recursive: true, force: true }));

  it("is the same for the same files in another folder", () => {
    expect(siteVersion(copy)).toMatch(/^[0-9a-f]{16}$/);
    expect(siteVersion(copy)).toBe(siteVersion());
  });

  it("changes when the site's source changes", () => {
    writeFileSync(join(copy, "src/new-file.txt"), "x");
    expect(siteVersion(copy)).not.toBe(siteVersion());
  });

  it("ignores files that don't affect the site", () => {
    writeFileSync(join(copy, "README.md"), "x");
    writeFileSync(join(copy, "src/.DS_Store"), "x");
    expect(siteVersion(copy)).toBe(siteVersion());
  });
});
