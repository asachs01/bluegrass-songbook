/**
 * The keys a player changed on this phone, for one list: a chart id to the key
 * they picked. They are kept with the identity of the list they were made on
 * (`listId`), so when a different list ships they read as none and the new list
 * shows the leader's keys. The list itself is never written to.
 *
 * `parseKeyPicks` never throws: a stale or hand-edited record reads as its
 * valid part, because the leader's key is the usual answer and a crash at a jam
 * is not.
 */
import { KEYS, type Key } from "./pitch";

export const KEY_PICKS_SCHEMA_VERSION = 1;
export const KEY_PICKS_STORAGE_KEY = "songbook.keyPicks.v1";

/** A chart id such as `chart:shady-grove`, to the key the player picked for it. */
export type KeyPicks = Record<string, Key>;

const KEY_SET: ReadonlySet<string> = new Set(KEYS);

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function parseKeyPicks(raw: string | null, forList: string): KeyPicks {
  if (raw === null) return {};
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!isRecord(value) || value.schemaVersion !== KEY_PICKS_SCHEMA_VERSION) return {};
  if (value.list !== forList || !isRecord(value.picks)) return {};
  const picks: KeyPicks = {};
  for (const [id, key] of Object.entries(value.picks)) {
    if (typeof key === "string" && KEY_SET.has(key)) picks[id] = key as Key;
  }
  return picks;
}

export function serializeKeyPicks(forList: string, picks: KeyPicks): string {
  return JSON.stringify({ schemaVersion: KEY_PICKS_SCHEMA_VERSION, list: forList, picks });
}
