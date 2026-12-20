/**
 * The setlist: an ordered list of chart ids, each with the key you chose for
 * it. References only (`chart:<slug>` and a key), so the record stays small.
 * Local, in `localStorage`, no network.
 *
 * Every function returns a new list and none mutates its input; a call that
 * changes nothing returns the SAME list, so a caller can compare by identity.
 * `parseSetlist` never throws: a stale or hand-edited record reads as its valid
 * part, because a setlist is rebuilt in a minute and a crash at a jam is not.
 */
import { KEYS, type Key } from "./pitch";

export const SETLIST_SCHEMA_VERSION = 1;
export const SETLIST_STORAGE_KEY = "songbook.setlist.v1";

export type SetlistEntry = { id: string; key: Key };
export type Setlist = { schemaVersion: 1; entries: SetlistEntry[] };

export function emptySetlist(): Setlist {
  return { schemaVersion: SETLIST_SCHEMA_VERSION, entries: [] };
}

const KEY_SET: ReadonlySet<string> = new Set(KEYS);

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** The valid part of a saved setlist: known ids only, first of a duplicate, real keys only. */
export function parseSetlist(raw: string | null, known: ReadonlySet<string>): Setlist {
  if (raw === null) return emptySetlist();
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return emptySetlist();
  }
  if (!isRecord(value) || value.schemaVersion !== SETLIST_SCHEMA_VERSION || !Array.isArray(value.entries)) {
    return emptySetlist();
  }
  const seen = new Set<string>();
  const entries: SetlistEntry[] = [];
  for (const item of value.entries) {
    if (!isRecord(item)) continue;
    const { id, key } = item;
    if (typeof id !== "string" || typeof key !== "string") continue;
    if (!known.has(id) || !KEY_SET.has(key) || seen.has(id)) continue;
    seen.add(id);
    entries.push({ id, key: key as Key });
  }
  return { schemaVersion: SETLIST_SCHEMA_VERSION, entries };
}

export function serializeSetlist(setlist: Setlist): string {
  return JSON.stringify(setlist);
}

export function addSong(setlist: Setlist, id: string, key: Key): Setlist {
  if (setlist.entries.some((e) => e.id === id)) return setlist;
  return { ...setlist, entries: [...setlist.entries, { id, key }] };
}

export function removeSong(setlist: Setlist, id: string): Setlist {
  if (!setlist.entries.some((e) => e.id === id)) return setlist;
  return { ...setlist, entries: setlist.entries.filter((e) => e.id !== id) };
}

export function moveSong(setlist: Setlist, id: string, delta: -1 | 1): Setlist {
  const from = setlist.entries.findIndex((e) => e.id === id);
  const to = from + delta;
  if (from === -1 || to < 0 || to >= setlist.entries.length) return setlist;
  const entries = [...setlist.entries];
  [entries[from], entries[to]] = [entries[to], entries[from]];
  return { ...setlist, entries };
}

/** A song named in a pasted post; `key` is absent when the post gave none. */
export type PastedSong = { id: string; key?: Key; defaultKey: Key };

/** The key a pasted song lands in: the post's, else yours, else the chart's. */
export function pastedKey(setlist: Setlist, song: PastedSong): Key {
  return song.key ?? setlist.entries.find((e) => e.id === song.id)?.key ?? song.defaultKey;
}

/** The list becomes the post, in its order. No songs is no change, never an empty list. */
export function replaceSongs(setlist: Setlist, songs: readonly PastedSong[]): Setlist {
  const entries = songs.map((s) => ({ id: s.id, key: pastedKey(setlist, s) }));
  const same =
    entries.length === setlist.entries.length &&
    entries.every((e, i) => e.id === setlist.entries[i].id && e.key === setlist.entries[i].key);
  return entries.length === 0 || same ? setlist : { ...setlist, entries };
}

/** Yours stay where they are, in the post's keys; the rest join at the end. */
export function mergeSongs(setlist: Setlist, songs: readonly PastedSong[]): Setlist {
  return songs.reduce((list, song) => {
    const key = pastedKey(list, song);
    return addSong(setSongKey(list, song.id, key), song.id, key);
  }, setlist);
}

export function setSongKey(setlist: Setlist, id: string, key: Key): Setlist {
  // The same list back when nothing changes, as moveSong does, so a state setter bails out.
  if (setlist.entries.every((e) => e.id !== id || e.key === key)) return setlist;
  return {
    ...setlist,
    entries: setlist.entries.map((e) => (e.id === id ? { ...e, key } : e)),
  };
}
