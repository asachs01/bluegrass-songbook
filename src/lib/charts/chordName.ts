import { SEMITONE, type Key } from "../pitch";
import { numeralChord } from "./numeral";

const SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const FLAT_KEYS = new Set<string>(["F", "Bb", "Eb", "Ab", "Db", "Gb"]);

/**
 * The chord a numeral names in a key: "G", "Em". Throws on a bad numeral, as
 * `numeralChord` does. `preferFlat` spells the root with flats whatever the key,
 * for a caller that knows the degree is a flat one ("Bb", not "A#").
 */
export function chordName(key: Key, numeral: string, preferFlat = false): string {
  const { semitones, quality } = numeralChord(numeral);
  const names = preferFlat || FLAT_KEYS.has(key) ? FLAT : SHARP;
  const root = names[(SEMITONE[key] + semitones) % 12];
  return quality === "minor" ? `${root}m` : root;
}
