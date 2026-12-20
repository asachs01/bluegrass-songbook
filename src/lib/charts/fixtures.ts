import type { ChartFile } from "./types";

/** Angeline the Baker as the songbook gives it (page 3): two parts, one split bar. */
export const ANGELINE: ChartFile = {
  title: "Angeline the Baker",
  defaultKey: "D",
  mode: "major",
  sections: [
    { label: "A Part", bars: [["I"], ["I"], ["I"], ["IV"], ["I"], ["I"], ["I", "IV"], ["I"]] },
    { label: "B Part", bars: [["I"], ["I"], ["I"], ["IV"], ["I"], ["I"], ["I", "IV"], ["I"]] },
  ],
};

/** A minor-key chart: Am, G, Am, Am — tonic A, so `i` and `bVII`. */
export const MINOR_SONG: ChartFile = {
  title: "Shady Grove",
  defaultKey: "A",
  mode: "aeolian",
  sections: [{ label: "Song", bars: [["i"], ["bVII"], ["i"], ["i"]] }],
};
