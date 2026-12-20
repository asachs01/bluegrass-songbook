import { describe, expect, it } from "vitest";
import { numeralChord, parseNumeral } from "./numeral";

/*
 * The oracle: every numeral the grammar admits, written out by hand with the
 * semitones above the key and the quality a musician would give it.
 */
const ADMITTED: Record<string, [number, "major" | "minor"]> = {
  I: [0, "major"], II: [2, "major"], III: [4, "major"], IV: [5, "major"],
  V: [7, "major"], VI: [9, "major"], VII: [11, "major"],
  i: [0, "minor"], ii: [2, "minor"], iii: [4, "minor"], iv: [5, "minor"],
  v: [7, "minor"], vi: [9, "minor"], vii: [11, "minor"],
  bII: [1, "major"], bIII: [3, "major"], bV: [6, "major"], bVI: [8, "major"], bVII: [10, "major"],
  bii: [1, "minor"], biii: [3, "minor"], bv: [6, "minor"], bvi: [8, "minor"], bvii: [10, "minor"],
};

/** Mistakes a hand could make in a chart file, and forms the grammar leaves out on purpose. */
const REFUSED = [
  "", "b", "VIII", "bVIII", "IIII", "IIV", "vii°", "V7", "#IV", "bI", "bIV", "bi", "biv",
  "bbVII", "Vi", "iV", " I", "I ", "BVII", "b VII",
];

describe("parseNumeral", () => {
  it("reads every numeral the grammar admits, against the hand-written table", () => {
    for (const [numeral, [semitones, quality]] of Object.entries(ADMITTED)) {
      expect(parseNumeral(numeral), numeral).toEqual({ semitones, quality });
    }
  });

  it("refuses anything else rather than guessing", () => {
    for (const numeral of REFUSED) expect(parseNumeral(numeral), JSON.stringify(numeral)).toBeUndefined();
  });
});

describe("numeralChord", () => {
  it("returns what parseNumeral reads", () => {
    expect(numeralChord("bVII")).toEqual({ semitones: 10, quality: "major" });
    expect(numeralChord("vi")).toEqual({ semitones: 9, quality: "minor" });
  });

  it("throws on a numeral the checker would have refused", () => {
    expect(() => numeralChord("bVIII")).toThrow(/not a numeral: "bVIII"/);
  });
});
