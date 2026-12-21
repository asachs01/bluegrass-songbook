/**
 * Reads the jam leader's pasted post into songs. A song line is "Title — Key";
 * anything else around it is talk. No network: the text is whatever the player
 * copied.
 */
import { squash, tuneSortKey } from "../text";
import { KEYS, SEMITONE, type Key } from "../pitch";
import type { Chart } from "./types";

export type PastedList = {
  /** In the post's order. `key` is absent when the line gave none. */
  songs: { chart: Chart; key?: Key }[];
  /** Titles the post gave a key to that have no chart here. */
  missing: string[];
};

/** A dash, or a hyphen with space either side: "Big-Eyed Rabbit" stays whole. */
const SEPARATOR = /\s*[—–]\s*|\s+-\s+/;

/** A key at the start of what follows the title; a note after it is ignored. */
const KEY = /^([A-Ga-g])(#|♯|♭|b| ?[Ff]lat| ?[Ss]harp)?(?:m|min| ?[Mm]inor| ?[Mm]ajor)?(?![A-Za-z])/;

/** Letters and digits, without a leading "The" or "A". */
const titleKey = (title: string) => squash(tuneSortKey(title.trim()));

/** The line without Discord's markdown, a list number or a bullet. */
const plain = (line: string) =>
  line.replace(/[*_~`]/g, "").trim().replace(/^(?:\d+[.)]|[-•>])\s+/, "");

function readKey(text: string): Key | undefined {
  const match = KEY.exec(text);
  if (!match) return undefined;
  const [, letter, accidental] = match;
  const step = !accidental ? 0 : /#|♯|harp/.test(accidental) ? 1 : -1;
  return KEYS[(SEMITONE[letter.toUpperCase() as Key] + step + 12) % 12];
}

/**
 * Whether pasted text is the week's list and not a title being looked for: more
 * than one line with something on it (the leader's post is a message and then the
 * songs), or a single line that reads "Title — Key". Asked of a paste only; typed
 * text is always a search.
 */
export function looksLikeList(text: string): boolean {
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  if (lines.length !== 1) return lines.length > 1;
  const [, ...afterTitle] = plain(lines[0]).split(SEPARATOR);
  return afterTitle.some((part) => readKey(part) !== undefined);
}

export function readPastedList(text: string, charts: readonly Chart[]): PastedList {
  const byTitle = new Map(charts.map((c) => [titleKey(c.title), c]));
  const songs = new Map<string, { chart: Chart; key?: Key }>();
  const missing = new Map<string, string>();

  for (const line of text.split("\n")) {
    const [title, ...rest] = plain(line).split(SEPARATOR);
    const id = titleKey(title);
    if (id === "") continue;
    const key = rest.map(readKey).find((k) => k !== undefined);
    const chart = byTitle.get(id);
    if (chart) {
      if (!songs.has(id)) songs.set(id, { chart, key });
    } else if (key) {
      if (!missing.has(id)) missing.set(id, title.trim());
    }
  }
  return { songs: [...songs.values()], missing: [...missing.values()] };
}
