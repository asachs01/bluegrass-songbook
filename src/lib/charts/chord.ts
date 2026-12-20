/**
 * A chart's chord numeral: a plain numeral (`I`, `bVII`, `iv`), optionally with
 * a trailing `7` for a dominant seventh. The songbook has A7 and E7, and
 * showing the plain major chord at a jam would be a wrong chord. The shared reader
 * (`parseNumeral`) is deliberately left without sevenths.
 */
import type { Key } from "../pitch";
import { chordName } from "./chordName";
import { parseNumeral } from "./numeral";

function split(numeral: string): { base: string; seventh: boolean } {
  return numeral.endsWith("7")
    ? { base: numeral.slice(0, -1), seventh: true }
    : { base: numeral, seventh: false };
}

export function isChartNumeral(numeral: string): boolean {
  return parseNumeral(split(numeral).base) !== undefined;
}

/** Which colour a chord's box takes: by its number, whatever its quality. */
export type DegreeTone = "1" | "4" | "5" | "other";

const TONES: Record<string, DegreeTone> = { i: "1", iv: "4", v: "5" };

export function degreeTone(numeral: string): DegreeTone {
  return TONES[split(numeral).base.toLowerCase()] ?? "other";
}

/**
 * "E7", "Am", "G". Throws on a bad numeral, as `chordName` does. A flat degree
 * (`bVII`, `bIII`) is spelled with flats in every key: "Bb", never "A#".
 */
export function chartChordName(key: Key, numeral: string): string {
  const { base, seventh } = split(numeral);
  return chordName(key, base, base.startsWith("b")) + (seventh ? "7" : "");
}
