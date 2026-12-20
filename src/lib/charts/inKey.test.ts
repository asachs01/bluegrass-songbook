import { describe, it, expect } from "vitest";
import { chartInKey, chartKeyLabel, chartRows } from "./inKey";
import { ANGELINE, MINOR_SONG } from "./fixtures";
import type { ChartFile } from "./types";

describe("chartInKey", () => {
  it("names Angeline in D, with the split bar as two chords", () => {
    const [a] = chartInKey(ANGELINE, "D");
    expect(a.label).toBe("A Part");
    expect(a.bars).toEqual([["D"], ["D"], ["D"], ["G"], ["D"], ["D"], ["D", "G"], ["D"]]);
  });

  it("names the same chart in A", () => {
    const [a] = chartInKey(ANGELINE, "A");
    expect(a.bars.slice(0, 4)).toEqual([["A"], ["A"], ["A"], ["D"]]);
  });

  // Flat keys spell flat, never "A#" or "G#".
  it("spells flat keys flat", () => {
    const chart: ChartFile = { ...ANGELINE, sections: [{ label: "S", bars: [["I"], ["IV"], ["V"]] }] };
    expect(chartInKey(chart, "Bb")[0].bars).toEqual([["Bb"], ["Eb"], ["F"]]);
    expect(chartInKey(chart, "Eb")[0].bars).toEqual([["Eb"], ["Ab"], ["Bb"]]);
  });

  // A flat degree is spelled flat in ANY key. Natural keys once spelled it with
  // a sharp ("A#" for the flat seven in C), which reads wrong at a jam.
  it("spells a flat degree flat in a natural or sharp key too", () => {
    const flat = (n: string): ChartFile => ({ ...ANGELINE, sections: [{ label: "S", bars: [[n]] }] });
    expect(chartInKey(flat("bVII"), "C")[0].bars).toEqual([["Bb"]]);
    expect(chartInKey(flat("bIII"), "G")[0].bars).toEqual([["Bb"]]);
    expect(chartInKey(flat("bVI"), "D")[0].bars).toEqual([["Bb"]]);
    expect(chartInKey(flat("bIII"), "C")[0].bars).toEqual([["Eb"]]);
    // Where the flat and sharp names agree, nothing changes.
    expect(chartInKey(flat("bVII"), "A")[0].bars).toEqual([["G"]]);
    expect(chartInKey(flat("bIII"), "A")[0].bars).toEqual([["C"]]);
    // A sharp key still spells its sharp degrees with sharps.
    expect(chartInKey(flat("VII"), "A")[0].bars).toEqual([["G#"]]);
  });

  it("names a seventh with the 7 kept, in sharp and flat keys", () => {
    const chart: ChartFile = { ...ANGELINE, sections: [{ label: "S", bars: [["I7"], ["V7"], ["I", "V7"]] }] };
    expect(chartInKey(chart, "A")[0].bars).toEqual([["A7"], ["E7"], ["A", "E7"]]);
    expect(chartInKey(chart, "Bb")[0].bars).toEqual([["Bb7"], ["F7"], ["Bb", "F7"]]);
  });

  it("names a minor-key chart: Am and G in A", () => {
    expect(chartInKey(MINOR_SONG, "A")[0].bars).toEqual([["Am"], ["G"], ["Am"], ["Am"]]);
  });
});

describe("chartKeyLabel", () => {
  it("adds the m for a minor mode and not for a major one", () => {
    expect(chartKeyLabel(MINOR_SONG, "A")).toBe("Am");
    expect(chartKeyLabel(ANGELINE, "A")).toBe("A");
  });
});

describe("chartRows: the rows of four a chart takes on screen", () => {
  it("adds up each section's rows", () => {
    expect(chartRows(ANGELINE)).toBe(4);
  });

  it("gives a part-filled row its own line", () => {
    const long: ChartFile = { ...ANGELINE, sections: [{ label: "Verse", bars: Array.from({ length: 17 }, (): [string] => ["I"]) }] };
    expect(chartRows(long)).toBe(5);
  });
});
