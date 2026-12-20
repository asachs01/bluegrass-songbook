import { describe, it, expect } from "vitest";
import { capoLabel, defaultShape } from "./charts/capo";
import { waysFor, type Way } from "./charts/capoWays";
import { chartInKey } from "./charts/inKey";
import type { ChartFile } from "./charts/types";
import { KEYS, MODES } from "./pitch";
import fixture from "./__fixtures__/old-app-parity.json";

/**
 * This project was copied from an app that already got the chord and capo
 * answers right. The fixture is what that app said, once, at copy time: every
 * chart in all 12 keys, every key's ways in all four modes, and each capo card.
 * It also holds the 50 charts it was worked from (`inputs`), so these tests pin
 * the MATHS and never read `content/`: correcting a chord or adding a song
 * cannot turn them red. It is not meant to be kept in step afterwards; if the
 * maths here is changed on purpose, regenerate it. Until then a copy that
 * disagrees is a copy that is wrong.
 */
type Fixture = {
  inputs: Record<string, ChartFile>;
  letters: Record<string, Record<string, { label: string; bars: string[][] }[]>>;
  ways: Record<string, Way[]>;
  cards: Record<string, { label: string; value: string }>;
};
const expected = fixture as unknown as Fixture;

describe("parity with the app this was copied from", () => {
  it("has an input for every chart it has letters for", () => {
    expect(Object.keys(expected.inputs)).toHaveLength(50);
    expect(Object.keys(expected.inputs).sort()).toEqual(Object.keys(expected.letters).sort());
  });

  it("shows every chart in every key with the same letters", () => {
    for (const [slug, chart] of Object.entries(expected.inputs)) {
      for (const key of KEYS) {
        expect(chartInKey(chart, key), `${slug} in ${key}`).toEqual(expected.letters[slug][key]);
      }
    }
  });

  it("lists the same ways to play every key in every mode", () => {
    expect(Object.keys(expected.ways)).toHaveLength(KEYS.length * MODES.length);
    for (const key of KEYS) {
      for (const mode of MODES) {
        expect(waysFor(key, mode), `ways for ${key} ${mode}`).toEqual(expected.ways[`${key}:${mode}`]);
      }
    }
  });

  it("writes the same capo card for every key in every mode", () => {
    for (const key of KEYS) {
      for (const mode of MODES) {
        expect(capoLabel(defaultShape(key, mode), mode), `card for ${key} ${mode}`).toEqual(
          expected.cards[`${key}:${mode}`],
        );
      }
    }
  });
});
