import { describe, it, expect } from "vitest";
import { ChartSchema } from "./chartSchema";
import { ANGELINE } from "./fixtures";

const bars = (n: number) => Array.from({ length: n }, () => ["I"]);

describe("ChartSchema", () => {
  it("accepts a real chart, with a split bar", () => {
    expect(ChartSchema.safeParse(ANGELINE).success).toBe(true);
  });

  // The schema is what keeps words and melody out of this repo: a stray field
  // is REJECTED, not stripped, at every level.
  it("rejects a lyrics field", () => {
    expect(ChartSchema.safeParse({ ...ANGELINE, lyrics: ["x"] }).success).toBe(false);
  });

  it("rejects a melody field", () => {
    expect(ChartSchema.safeParse({ ...ANGELINE, melody: [] }).success).toBe(false);
  });

  it("rejects a section carrying an extra field", () => {
    const bad = { ...ANGELINE, sections: [{ label: "A", bars: [["I"]], lyrics: "x" }] };
    expect(ChartSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a bar of three chords", () => {
    const bad = { ...ANGELINE, sections: [{ label: "A", bars: [["I", "IV", "V"]] }] };
    expect(ChartSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a bad numeral", () => {
    const bad = { ...ANGELINE, sections: [{ label: "A", bars: [["VIII"]] }] };
    expect(ChartSchema.safeParse(bad).success).toBe(false);
  });

  // A section is one songbook block, not a form: Blue Moon of Kentucky's B Part
  // is 17 bars, so the cap is 32.
  it("rejects an empty section and one of 33 bars, and accepts 17 and 32", () => {
    expect(ChartSchema.safeParse({ ...ANGELINE, sections: [{ label: "A", bars: [] }] }).success).toBe(false);
    expect(ChartSchema.safeParse({ ...ANGELINE, sections: [{ label: "A", bars: bars(33) }] }).success).toBe(false);
    expect(ChartSchema.safeParse({ ...ANGELINE, sections: [{ label: "A", bars: bars(32) }] }).success).toBe(true);
    expect(ChartSchema.safeParse({ ...ANGELINE, sections: [{ label: "A", bars: bars(17) }] }).success).toBe(true);
  });

  // The songbook has dominant sevenths (Blues Stay Away From Me: A7, E7).
  // Showing E for E7 would be a wrong chord at a jam, so a chart numeral may end
  // in 7; the plain numeral reader is left without sevenths.
  it("accepts a seventh and rejects a malformed one", () => {
    const withBar = (n: string) => ({ ...ANGELINE, sections: [{ label: "A", bars: [[n]] }] });
    for (const ok of ["V7", "I7", "bVII7", "i7"]) expect(ChartSchema.safeParse(withBar(ok)).success).toBe(true);
    for (const bad of ["7", "V77", "V9", "VIII7"]) expect(ChartSchema.safeParse(withBar(bad)).success).toBe(false);
  });

  it("requires a mode and a known key", () => {
    const noMode: Partial<typeof ANGELINE> = { ...ANGELINE };
    delete noMode.mode;
    expect(ChartSchema.safeParse(noMode).success).toBe(false);
    expect(ChartSchema.safeParse({ ...ANGELINE, defaultKey: "H" }).success).toBe(false);
  });
});
