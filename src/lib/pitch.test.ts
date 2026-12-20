import { describe, it, expect } from "vitest";
import { KEYS, MODES, SEMITONE, SHAPES, isMinor, transpose } from "./pitch";

describe("KEYS", () => {
  it("has 12 keys indexed by semitone", () => {
    expect(KEYS).toHaveLength(12);
    KEYS.forEach((k, i) => expect(SEMITONE[k]).toBe(i));
  });
});

describe("SHAPES", () => {
  it("lists the five open chord shapes", () => {
    expect([...SHAPES]).toEqual(["C", "A", "G", "E", "D"]);
  });
});

describe("transpose", () => {
  it("transposes up", () => {
    expect(transpose("G", 2)).toBe("A");
    expect(transpose("G", 5)).toBe("C");
  });

  it("wraps past B", () => {
    expect(transpose("B", 1)).toBe("C");
    expect(transpose("A", 4)).toBe("C#");
  });

  it("round-trips every key at every capo 0-7", () => {
    for (const playing of KEYS) {
      for (let capo = 0; capo <= 7; capo++) {
        const concert = transpose(playing, capo);
        expect((SEMITONE[playing] + capo) % 12).toBe(SEMITONE[concert]);
      }
    }
  });
});

describe("modes", () => {
  it("lists exactly major, dorian, aeolian and mixolydian", () => {
    expect(MODES).toEqual(["major", "dorian", "aeolian", "mixolydian"]);
  });

  it("treats dorian and aeolian as minor, major as not", () => {
    expect(isMinor("dorian")).toBe(true);
    expect(isMinor("aeolian")).toBe(true);
    expect(isMinor("major")).toBe(false);
  });

  // `isMinor` must not be `mode !== "major"`, which is only right while every
  // other mode is minor. Mixolydian is modal and still takes a major chord, so
  // that test would call it minor and put an "m" on every chord and key label.
  it("treats mixolydian as major, since it takes a major chord", () => {
    expect(isMinor("mixolydian")).toBe(false);
  });

  it("gives every mode an explicit quality rather than defaulting", () => {
    // Guards the table, not the current members: a fifth mode added without an
    // entry would read undefined here and fail rather than inherit a third.
    for (const mode of MODES) {
      expect(typeof isMinor(mode), `${mode} has no declared quality`).toBe("boolean");
    }
  });
});
