/**
 * The ways to play a key, and which one is in force. `capo.ts` holds the usual
 * answer, written out; this derives every other way by arithmetic, so a key's
 * list can never name a shape that does not sound in it.
 */
import { isMinor, SEMITONE, SHAPES, type Key, type Mode } from "../pitch";
import { defaultShape, type ShapeOption } from "./capo";

/** The capo goes no higher than this: past fret 5 the shapes sit awkwardly and the neck is short. */
export const MAX_CAPO = 5;

/** The open shapes a minor key is fingered in. */
const MINOR_SHAPES: readonly Key[] = ["A", "D", "E"];

export type Way = ShapeOption & { usual: boolean };

/**
 * What the player chose on this phone: one way per key (and mode), and whether
 * to show the key's own chords instead of any capo shapes. A pick is only a
 * request; `resolveWay` checks it is still one of the key's ways.
 */
export type CapoPrefs = { picks: Record<string, ShapeOption>; noCapo: boolean };

export const NO_PREFS: CapoPrefs = Object.freeze({
  picks: Object.freeze({}) as Record<string, ShapeOption>,
  noCapo: false,
});

const sameWay = (a: ShapeOption, b: ShapeOption) => a.shape === b.shape && a.capo === b.capo;

/** What a pick is stored under: "A:major". Dorian and mixolydian follow `isMinor`, as the chords do. */
export function pickId(key: Key, mode: Mode): string {
  return `${key}:${isMinor(mode) ? "minor" : "major"}`;
}

/** The open shapes a key's mode is fingered in: the five, or A, D and E for a minor one. */
export function openShapes(mode: Mode): readonly Key[] {
  return isMinor(mode) ? MINOR_SHAPES : SHAPES;
}

/**
 * The fret the capo goes on to play `shape` in `key`: the one calculation behind
 * every way, so a line cannot name a capo the card would not.
 */
export function capoFor(key: Key, shape: Key): number {
  return (SEMITONE[key] - SEMITONE[shape] + 12) % 12;
}

/**
 * Every open shape that reaches `key` with the capo at fret 5 or lower, and the
 * key's own chords with no capo. Today's answer first, marked `usual`, then the
 * fewest frets up. Where the key's own chords are an open shape, that is one way.
 */
export function waysFor(key: Key, mode: Mode): Way[] {
  const usual = defaultShape(key, mode);
  const found: ShapeOption[] = [];
  for (const shape of openShapes(mode)) {
    const capo = capoFor(key, shape);
    if (capo <= MAX_CAPO) found.push({ shape, capo });
  }
  if (!found.some((w) => w.capo === 0)) found.push({ shape: key, capo: 0 });
  return found
    .map((w) => ({ ...w, usual: sameWay(w, usual) }))
    .sort((a, b) => Number(b.usual) - Number(a.usual) || a.capo - b.capo);
}

/** The one way in force. Every screen is handed this; none works it out again. */
export function resolveWay(key: Key, mode: Mode, prefs: CapoPrefs): ShapeOption {
  if (prefs.noCapo) return { shape: key, capo: 0 };
  const pick = prefs.picks[pickId(key, mode)];
  const way = pick && waysFor(key, mode).find((w) => sameWay(w, pick));
  return way ? { shape: way.shape, capo: way.capo } : defaultShape(key, mode);
}

/** Picking the usual way forgets the pick, so it keeps following the usual. */
export function withPick(prefs: CapoPrefs, key: Key, mode: Mode, way: ShapeOption): CapoPrefs {
  if (!waysFor(key, mode).some((w) => sameWay(w, way))) return prefs;
  const id = pickId(key, mode);
  const current = prefs.picks[id];
  if (sameWay(way, defaultShape(key, mode))) {
    if (!current) return prefs;
    const picks = { ...prefs.picks };
    delete picks[id];
    return { ...prefs, picks };
  }
  if (current && sameWay(current, way)) return prefs;
  return { ...prefs, picks: { ...prefs.picks, [id]: { shape: way.shape, capo: way.capo } } };
}

export function withNoCapo(prefs: CapoPrefs, noCapo: boolean): CapoPrefs {
  return prefs.noCapo === noCapo ? prefs : { ...prefs, noCapo };
}
