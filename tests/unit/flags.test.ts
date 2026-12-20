import { describe, expect, it } from "vitest";
import packageJson from "../../package.json";
import { SERVICES } from "../../src/data/services";
import { FLAGS, isEnabled, type Flag } from "../../src/flags";

describe("isEnabled", () => {
  it("follows src/flags.ts when nothing is forced", () => {
    for (const flag of Object.keys(FLAGS) as Flag[])
      expect(isEnabled(flag, "")).toBe(FLAGS[flag]);
  });

  it("turns on the flags named in FLAGS, and only those", () => {
    expect(isEnabled("services", "other, services")).toBe(true);
    expect(isEnabled("services", "other")).toBe(FLAGS.services);
  });

  it("has every flag on in the build used to test hidden features", () => {
    const forced = /FLAGS=(\S+)/.exec(packageJson.scripts["build:flags"])![1];
    expect(forced.split(",").sort()).toEqual(Object.keys(FLAGS).sort());
  });
});

it("the services page has the same offers and steps in both languages", () => {
  expect(SERVICES.es.offers).toHaveLength(SERVICES.en.offers.length);
  expect(SERVICES.es.steps).toHaveLength(SERVICES.en.steps.length);
});
