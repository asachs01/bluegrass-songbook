/**
 * Keys, modes and the open chord shapes: what the chord and capo maths need,
 * and nothing else.
 */

/** Canonical key spellings. Index equals semitone from C. */
export const KEYS = [
  "C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B",
] as const;

export type Key = (typeof KEYS)[number];

export const SEMITONE: Record<Key, number> = Object.fromEntries(
  KEYS.map((k, i) => [k, i]),
) as Record<Key, number>;

/** The five open chord shapes a capo lets a player use, in the order players name them. */
export const SHAPES = ["C", "A", "G", "E", "D"] as const;
export type Shape = (typeof SHAPES)[number];

/**
 * The modes a chart can be written in. Mode is a property of the chart rather
 * than of a key: it survives a capo unchanged. Keeping it off `KEYS` leaves
 * `SEMITONE`, `transpose` and the capo arithmetic as twelve pitch classes.
 */
export const MODES = ["major", "dorian", "aeolian", "mixolydian"] as const;

export type Mode = (typeof MODES)[number];

/**
 * Each mode's chord quality: whether its chords are named as major or minor.
 *
 * This is a table rather than a test against `major` because "not major" and
 * "minor" stopped being the same set when Mixolydian arrived: it is modal *and*
 * takes major chords. `isMinor` written as `mode !== "major"` would put an "m"
 * on every Mixolydian chord and key label, silently, with every test green.
 *
 * A table makes the quality a property each mode must state. Adding a fifth
 * mode is a type error here until it does, rather than a default that happens
 * to be wrong.
 */
const CHORD_QUALITY: Record<Mode, "major" | "minor"> = {
  major: "major",
  dorian: "minor",
  aeolian: "minor",
  mixolydian: "major",
};

/**
 * Whether a mode's chords are minor. Dorian and Aeolian are; major and
 * Mixolydian are not. Chord names and key labels branch here rather than on the
 * mode itself, because several modes share one quality.
 */
export function isMinor(mode: Mode): boolean {
  return CHORD_QUALITY[mode] === "minor";
}

export function transpose(key: Key, semitones: number): Key {
  const i = (((SEMITONE[key] + semitones) % 12) + 12) % 12;
  return KEYS[i];
}
