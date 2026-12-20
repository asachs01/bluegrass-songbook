import { isMinor, type Key } from "../pitch";
import { chartChordName } from "./chord";
import type { ChartFile } from "./types";

/** A chart's sections with every numeral turned into the chord it names in `key`. */
export function chartInKey(chart: ChartFile, key: Key): { label: string; bars: string[][] }[] {
  return chart.sections.map((section) => ({
    label: section.label,
    bars: section.bars.map((bar) => bar.map((numeral) => chartChordName(key, numeral))),
  }));
}

/** The rows of four the whole chart takes, which the screen's type is sized from. */
export function chartRows(chart: ChartFile): number {
  return chart.sections.reduce((rows, section) => rows + Math.ceil(section.bars.length / 4), 0);
}

/** "A", or "Am" for a minor-mode chart. */
export function chartKeyLabel(chart: ChartFile, key: Key): string {
  return isMinor(chart.mode) ? `${key}m` : key;
}
