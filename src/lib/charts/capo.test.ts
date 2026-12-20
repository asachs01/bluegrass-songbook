import { describe, it, expect } from "vitest";
import { capoLabel, defaultShape } from "./capo";
import { KEYS, SEMITONE } from "../pitch";

describe("defaultShape", () => {
  // The two tables, written out: sounds in → shapes, capo.
  it.each([
    ["C", "C", 0], ["C#", "C", 1], ["D", "D", 0], ["Eb", "D", 1], ["E", "E", 0], ["F", "D", 3],
    ["F#", "D", 4], ["G", "G", 0], ["Ab", "G", 1], ["A", "G", 2], ["Bb", "G", 3], ["B", "G", 4],
  ] as const)("major %s is %s shapes, capo %i", (key, shape, capo) => {
    expect(defaultShape(key, "major")).toEqual({ shape, capo });
  });

  it.each([
    ["A", "A", 0], ["Bb", "A", 1], ["B", "A", 2], ["C", "A", 3], ["C#", "A", 4], ["D", "D", 0],
    ["Eb", "D", 1], ["E", "E", 0], ["F", "E", 1], ["F#", "E", 2], ["G", "E", 3], ["Ab", "E", 4],
  ] as const)("minor %s is %sm shapes, capo %i", (key, shape, capo) => {
    expect(defaultShape(key, "aeolian")).toEqual({ shape, capo });
  });

  it("always sounds in the key asked for", () => {
    for (const mode of ["major", "aeolian"] as const) {
      for (const key of KEYS) {
        const { shape, capo } = defaultShape(key, mode);
        expect((SEMITONE[shape] + capo) % 12, `${key} ${mode}`).toBe(SEMITONE[key]);
      }
    }
  });
});

describe("capoLabel", () => {
  it("says where the capo goes and what to finger", () => {
    expect(capoLabel({ shape: "G", capo: 2 }, "major")).toEqual({
      label: "Capo on fret", value: "2 · G shapes",
    });
  });

  it("says there is no capo", () => {
    expect(capoLabel({ shape: "G", capo: 0 }, "major")).toEqual({
      label: "No capo", value: "G shapes",
    });
  });

  it("names minor shapes with the m", () => {
    expect(capoLabel({ shape: "E", capo: 3 }, "aeolian")).toEqual({
      label: "Capo on fret", value: "3 · Em shapes",
    });
  });
});
