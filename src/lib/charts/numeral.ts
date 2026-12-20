/**
 * A Roman numeral, read.
 *
 * The numeral is the ONLY authority for its chord: it says how far above the
 * key the root sits and, by its case, whether the chord is major or minor. A
 * chart file holding a semitone count or a quality beside it could disagree
 * with itself; one field cannot.
 *
 * Zod-free: the app imports this. The schema's numeral rule calls
 * `parseNumeral`, so the checker and the app read a numeral one way.
 */
type Quality = "major" | "minor";

export type NumeralChord = { semitones: number; quality: Quality };

/** Semitones above the key, for each degree of the major scale. */
const DEGREE_SEMITONES: Record<string, number> = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };

/**
 * The degrees a flat may lower: the five notes the major scale lacks. A flat
 * I or IV would only respell VII or III, so they are refused, not read.
 */
const FLATTABLE = new Set(["II", "III", "V", "VI", "VII"]);

/** Upper-case is major, lower-case minor. A table, not a ternary on quality. */
const CASE_QUALITY: Record<"upper" | "lower", Quality> = { upper: "major", lower: "minor" };

/** An optional flat, then one numeral wholly upper- or wholly lower-case. */
const PATTERN = /^(b?)(I|II|III|IV|V|VI|VII|i|ii|iii|iv|v|vi|vii)$/;

/** The chord a numeral names, or `undefined` when it is not one this grammar admits. */
export function parseNumeral(numeral: string): NumeralChord | undefined {
  const match = PATTERN.exec(numeral);
  if (match === null) return undefined;
  const [, flat, roman] = match;
  const degree = roman.toUpperCase();
  if (flat === "b" && !FLATTABLE.has(degree)) return undefined;
  return {
    semitones: DEGREE_SEMITONES[degree] - (flat === "b" ? 1 : 0),
    quality: CASE_QUALITY[roman === degree ? "upper" : "lower"],
  };
}

/**
 * For code that reads the checked charts. `validate:charts` refuses a bad
 * numeral before the app can see one, so meeting one here means a stale or
 * hand-edited manifest: a crash on the page that needs it, not a silent chord.
 */
export function numeralChord(numeral: string): NumeralChord {
  const chord = parseNumeral(numeral);
  if (chord === undefined) throw new Error(`not a numeral: "${numeral}"`);
  return chord;
}
