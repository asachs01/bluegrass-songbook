import { describe, it, expect } from "vitest";
import * as capoWays from "./capoWays";
import {
  capoFor, MAX_CAPO, NO_PREFS, openShapes, pickId, resolveWay, waysFor, withNoCapo, withPick,
  type CapoPrefs,
} from "./capoWays";
import { defaultShape } from "./capo";
import { KEYS, MODES, SEMITONE, transpose, type Key, type Mode } from "../pitch";

const TWO_MODES: Mode[] = ["major", "aeolian"];
/** "G2 A0 E5": shape then capo, in the order the player is shown them. */
const read = (key: Key, mode: Mode) => waysFor(key, mode).map((w) => `${w.shape}${w.capo}`).join(" ");

describe("waysFor", () => {
  // The table, written out: the usual first, then fewest frets up.
  it.each([
    ["C", "C0 A3 G5"], ["C#", "C1 C#0 A4"], ["D", "D0 C2 A5"], ["Eb", "D1 Eb0 C3"],
    ["E", "E0 D2 C4"], ["F", "D3 F0 E1 C5"], ["F#", "D4 F#0 E2"], ["G", "G0 E3 D5"],
    ["Ab", "G1 Ab0 E4"], ["A", "G2 A0 E5"], ["Bb", "G3 Bb0 A1"], ["B", "G4 B0 A2"],
  ] as const)("major %s: %s", (key, ways) => {
    expect(read(key, "major")).toBe(ways);
  });

  it.each([
    ["A", "A0 E5"], ["Bb", "A1 Bb0"], ["F", "E1 F0 D3"], ["D", "D0 A5"], ["E", "E0 D2"],
  ] as const)("minor %s: %s", (key, ways) => {
    expect(read(key, "aeolian")).toBe(ways);
  });

  it("starts with today's answer, marked usual, and nothing else is", () => {
    for (const mode of TWO_MODES) {
      for (const key of KEYS) {
        const ways = waysFor(key, mode);
        expect(ways[0], `${key} ${mode}`).toEqual({ ...defaultShape(key, mode), usual: true });
        expect(ways.filter((w) => w.usual)).toHaveLength(1);
      }
    }
  });

  it("only offers ways that sound in the key, within the capo limit, once each", () => {
    for (const mode of TWO_MODES) {
      for (const key of KEYS) {
        const ways = waysFor(key, mode);
        for (const { shape, capo } of ways) {
          expect((SEMITONE[shape] + capo) % 12, `${key} ${mode} ${shape}${capo}`).toBe(SEMITONE[key]);
          expect(capo).toBeGreaterThanOrEqual(0);
          expect(capo).toBeLessThanOrEqual(MAX_CAPO);
        }
        expect(new Set(ways.map((w) => `${w.shape}${w.capo}`)).size).toBe(ways.length);
        // The key's own chords, no capo, are always one of the ways.
        expect(ways.some((w) => w.shape === key && w.capo === 0), `${key} ${mode}`).toBe(true);
      }
    }
  });

  // Every key in every mode, including dorian and mixolydian (which follow
  // `isMinor`): a list that came back empty would leave a player with no answer.
  it("every key and mode has ways that sound the key", () => {
    for (const mode of MODES) {
      for (const key of KEYS) {
        const ways = waysFor(key, mode);
        expect(ways.length, `${key} ${mode}`).toBeGreaterThan(0);
        expect(ways[0].usual, `${key} ${mode}`).toBe(true);
        expect(ways.some((w) => w.capo === 0), `${key} ${mode}`).toBe(true);
        for (const way of ways) {
          expect(transpose(way.shape, way.capo), `${key} ${mode} ${way.shape}${way.capo}`).toBe(key);
        }
      }
    }
  });
});

describe("resolveWay", () => {
  const picked = (id: string, shape: Key, capo: number): CapoPrefs => ({
    noCapo: false,
    picks: { [id]: { shape, capo } },
  });

  it("is today's answer for every key and mode when nothing was picked", () => {
    for (const mode of TWO_MODES) {
      for (const key of KEYS) expect(resolveWay(key, mode, NO_PREFS)).toEqual(defaultShape(key, mode));
    }
  });

  it("uses a pick that is one of the key's ways", () => {
    expect(resolveWay("A", "major", picked("A:major", "E", 5))).toEqual({ shape: "E", capo: 5 });
  });

  // A stale or hand-edited record must read as the usual answer, never a wrong chord.
  it("ignores a pick that is no longer one of the key's ways", () => {
    expect(resolveWay("A", "major", picked("A:major", "C", 2))).toEqual({ shape: "G", capo: 2 });
    expect(resolveWay("A", "major", picked("A:major", "E", 6))).toEqual({ shape: "G", capo: 2 });
  });

  it("keeps a pick to its own key and its own mode", () => {
    const prefs = picked("A:major", "E", 5);
    expect(resolveWay("A", "aeolian", prefs)).toEqual(defaultShape("A", "aeolian"));
    expect(resolveWay("B", "major", prefs)).toEqual(defaultShape("B", "major"));
    expect(pickId("A", "dorian")).toBe("A:minor");
    expect(pickId("A", "mixolydian")).toBe("A:major");
  });

  it("shows the key's own chords while no capo is on, then gives the pick back", () => {
    const prefs = withNoCapo(picked("A:major", "E", 5), true);
    expect(resolveWay("A", "major", prefs)).toEqual({ shape: "A", capo: 0 });
    expect(resolveWay("C#", "major", prefs)).toEqual({ shape: "C#", capo: 0 });
    expect(resolveWay("A", "major", withNoCapo(prefs, false))).toEqual({ shape: "E", capo: 5 });
  });
});

describe("withPick", () => {
  it("stores a pick without touching the prefs it was given", () => {
    const before = Object.freeze({ noCapo: false, picks: Object.freeze({}) }) as CapoPrefs;
    const after = withPick(before, "A", "major", { shape: "E", capo: 5 });
    expect(after.picks).toEqual({ "A:major": { shape: "E", capo: 5 } });
    expect(before.picks).toEqual({});
  });

  it("forgets the pick when the usual way is chosen again", () => {
    const chosen = withPick(NO_PREFS, "A", "major", { shape: "E", capo: 5 });
    expect(withPick(chosen, "A", "major", { shape: "G", capo: 2 }).picks).toEqual({});
  });

  it("returns the same prefs when nothing would change", () => {
    expect(withPick(NO_PREFS, "A", "major", { shape: "C", capo: 2 })).toBe(NO_PREFS);
    expect(withPick(NO_PREFS, "A", "major", { shape: "G", capo: 2 })).toBe(NO_PREFS);
    expect(withNoCapo(NO_PREFS, false)).toBe(NO_PREFS);
  });
});

// The songbook has no "Why?": the line behind it is not part of this project.
describe("no why line", () => {
  it("is not exported", () => {
    expect("whyLine" in capoWays).toBe(false);
  });
});

describe("capoFor", () => {
  // Frets up from the shape to the key: the one calculation behind every way.
  it.each([
    ["B", "G", 4], ["D", "D", 0], ["D", "G", 7], ["C", "D", 10], ["A", "G", 2], ["Eb", "D", 1],
  ] as const)("%s from %s shapes is capo %i", (key, shape, capo) => {
    expect(capoFor(key, shape)).toBe(capo);
  });

  it("is what waysFor lists, for every key and mode", () => {
    for (const mode of TWO_MODES) {
      for (const key of KEYS) {
        for (const way of waysFor(key, mode)) {
          if (!openShapes(mode).includes(way.shape)) continue; // the key's own chords, no capo
          expect(way.capo, `${key} ${mode} ${way.shape}`).toBe(capoFor(key, way.shape));
        }
      }
    }
  });
});

describe("openShapes", () => {
  it("is the five open shapes for a major key and A, D, E for a minor one", () => {
    expect([...openShapes("major")]).toEqual(["C", "A", "G", "E", "D"]);
    expect([...openShapes("aeolian")]).toEqual(["A", "D", "E"]);
  });
});
