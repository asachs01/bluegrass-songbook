/**
 * The capo pick as it is kept on the phone: one way per key and mode, and the
 * "no capo" switch. References only, a few bytes.
 *
 * `parseCapoPrefs` never throws: a stale or hand-edited record reads as its
 * valid part, because the player's fallback is the usual answer and a crash at
 * a jam is not. Whether a kept pick is still one of the key's ways is not
 * decided here; `resolveWay` does that, so the rule lives in one place.
 */
import { MAX_CAPO, NO_PREFS, type CapoPrefs } from "./charts/capoWays";
import { KEYS, type Key } from "./pitch";
import type { ShapeOption } from "./charts/capo";

export const CAPO_PREFS_SCHEMA_VERSION = 1;
export const CAPO_PREFS_STORAGE_KEY = "songbook.capoWays.v1";

const KEY_SET: ReadonlySet<string> = new Set(KEYS);

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** "A:major" or "Bb:minor": a real key, then a mode we store. */
function isPickId(id: string): boolean {
  const [key, mode, ...rest] = id.split(":");
  return rest.length === 0 && KEY_SET.has(key) && (mode === "major" || mode === "minor");
}

function readPick(v: unknown): ShapeOption | null {
  if (!isRecord(v)) return null;
  const { shape, capo } = v;
  if (typeof shape !== "string" || !KEY_SET.has(shape)) return null;
  if (typeof capo !== "number" || !Number.isInteger(capo) || capo < 0 || capo > MAX_CAPO) return null;
  return { shape: shape as Key, capo };
}

export function parseCapoPrefs(raw: string | null): CapoPrefs {
  if (raw === null) return NO_PREFS;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return NO_PREFS;
  }
  if (!isRecord(value) || value.schemaVersion !== CAPO_PREFS_SCHEMA_VERSION) return NO_PREFS;
  const picks: Record<string, ShapeOption> = {};
  if (isRecord(value.picks)) {
    for (const [id, pick] of Object.entries(value.picks)) {
      const way = isPickId(id) ? readPick(pick) : null;
      if (way) picks[id] = way;
    }
  }
  return { picks, noCapo: value.noCapo === true };
}

export function serializeCapoPrefs(prefs: CapoPrefs): string {
  return JSON.stringify({
    schemaVersion: CAPO_PREFS_SCHEMA_VERSION,
    noCapo: prefs.noCapo,
    picks: prefs.picks,
  });
}
