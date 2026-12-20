/**
 * A song's chord chart. Zod-free: the app imports this; `chartSchema.ts` is the
 * schema. Chords only: no lyrics, no melody.
 */
import type { Key, Mode } from "../pitch";

/** One chord, or two when the songbook's two cells for the bar differ. Numerals, not letters. */
export type Bar = [string] | [string, string];

/** `label` is the songbook's own heading ("A Part", "Chorus"), or "Song" when it has none. */
export type ChartSection = { label: string; bars: Bar[] };

/**
 * Stored once, in numerals, and shown in any key. `defaultKey` is the key the
 * songbook gives; `mode` is required and only decides the key label ("Am").
 */
export type ChartFile = {
  title: string;
  defaultKey: Key;
  mode: Mode;
  sections: ChartSection[];
};

export type Chart = ChartFile & { slug: string };
