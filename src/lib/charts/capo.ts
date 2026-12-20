/**
 * Which shapes a song is fingered in, and where the capo goes. The player is
 * told both; working them out is the app's job.
 */
import { isMinor, type Key, type Mode } from "../pitch";

/** Finger `shape`, capo at `capo`, and it sounds in the key asked for. */
export type ShapeOption = { shape: Key; capo: number };

const same = (shape: Key): ShapeOption => ({ shape, capo: 0 });
const at = (shape: Key, capo: number): ShapeOption => ({ shape, capo });

/** Written out, not derived: which shape a player prefers is a choice. */
const MAJOR: Record<Key, ShapeOption> = {
  C: same("C"), "C#": at("C", 1), D: same("D"), Eb: at("D", 1), E: same("E"), F: at("D", 3),
  "F#": at("D", 4), G: same("G"), Ab: at("G", 1), A: at("G", 2), Bb: at("G", 3), B: at("G", 4),
};
const MINOR: Record<Key, ShapeOption> = {
  A: same("A"), Bb: at("A", 1), B: at("A", 2), C: at("A", 3), "C#": at("A", 4), D: same("D"),
  Eb: at("D", 1), E: same("E"), F: at("E", 1), "F#": at("E", 2), G: at("E", 3), Ab: at("E", 4),
};

export function defaultShape(key: Key, mode: Mode): ShapeOption {
  return (isMinor(mode) ? MINOR : MAJOR)[key];
}

/** The two lines of the capo card: "Capo on fret" over "2 · G shapes". */
export function capoLabel(option: ShapeOption, mode: Mode): { label: string; value: string } {
  const shapes = `${option.shape}${isMinor(mode) ? "m" : ""} shapes`;
  return option.capo === 0
    ? { label: "No capo", value: shapes }
    : { label: "Capo on fret", value: `${option.capo} · ${shapes}` };
}
