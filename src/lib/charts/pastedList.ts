/**
 * Reads the jam leader's pasted post into songs. A song line is "Title — Key"
 * or "Title (Key)"; anything else around it is talk. No network: the text is whatever the
 * maintainer gives `npm run setlist`, and the page never reads it.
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
 * A key written in brackets after the title: "(G)", "(F#m)". Only a capital A to G
 * that stands as a key counts, so "(slow)", "(Dave sings)" and "(a)" are notes.
 */
function bracketKey(text: string): Key | undefined {
  for (const [, inner] of text.matchAll(/\(([^)]*)\)/g)) {
    const written = inner.trim();
    const key = /^[A-G]/.test(written) ? readKey(written) : undefined;
    if (key) return key;
  }
  return undefined;
}

export function readPastedList(text: string, charts: readonly Chart[]): PastedList {
  const byTitle = new Map(charts.map((c) => [titleKey(c.title), c]));
  const songs = new Map<string, { chart: Chart; key?: Key }>();
  const missing = new Map<string, string>();

  for (const line of text.split("\n")) {
    const [whole, ...rest] = plain(line).split(SEPARATOR);
    // A title may carry a bracketed key or note ("Title (G) (slow)"): it is read without them,
    // unless a chart is titled with them.
    const bare = whole.split("(")[0];
    const id = titleKey(bare);
    if (id === "") continue;
    const key = rest.map(readKey).find((k) => k !== undefined) ?? bracketKey(whole);
    const chart = byTitle.get(titleKey(whole)) ?? byTitle.get(id);
    if (chart) {
      if (!songs.has(chart.slug)) songs.set(chart.slug, { chart, key });
    } else if (key) {
      if (!missing.has(id)) missing.set(id, bare.trim());
    }
  }
  return { songs: [...songs.values()], missing: [...missing.values()] };
}
