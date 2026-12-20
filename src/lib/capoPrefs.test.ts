import { describe, it, expect } from "vitest";
import { CAPO_PREFS_STORAGE_KEY, parseCapoPrefs, serializeCapoPrefs } from "./capoPrefs";
import { NO_PREFS, type CapoPrefs } from "./charts/capoWays";

const record = (picks: unknown, extra: Record<string, unknown> = {}) =>
  JSON.stringify({ schemaVersion: 1, noCapo: false, picks, ...extra });

describe("parseCapoPrefs", () => {
  // Blocked or stale storage reads as the usual answer, never a throw.
  it("is the usual answer when nothing is saved or what is saved is not ours", () => {
    for (const raw of [null, "", "not json", "{not json", "[]", "7", '{"schemaVersion":2,"picks":{}}', "{}"]) {
      expect(parseCapoPrefs(raw), String(raw)).toEqual(NO_PREFS);
    }
  });

  it("reads back what was written", () => {
    const prefs: CapoPrefs = {
      noCapo: true,
      picks: { "A:major": { shape: "E", capo: 5 }, "Bb:minor": { shape: "A", capo: 1 } },
    };
    expect(parseCapoPrefs(serializeCapoPrefs(prefs))).toEqual(prefs);
  });

  it("drops a pick it cannot trust and keeps the rest", () => {
    const good = { shape: "E", capo: 5 };
    const raw = record({
      "A:major": good,
      "H:major": good, // not a key
      "A:dorian": good, // not a mode we store
      "B:major": { shape: "Q", capo: 2 }, // not a shape
      "C:major": { shape: "G", capo: 6 }, // past the capo limit
      "D:major": { shape: "G", capo: -1 },
      "E:major": { shape: "G", capo: 2.5 },
      "F:major": { shape: "G", capo: "2" },
      "G:major": "G2",
      "Ab:major": null,
    });
    expect(parseCapoPrefs(raw).picks).toEqual({ "A:major": good });
  });

  it("reads a switch that is not true or false as off", () => {
    expect(parseCapoPrefs(record({}, { noCapo: "yes" })).noCapo).toBe(false);
    expect(parseCapoPrefs(record({}, { noCapo: true })).noCapo).toBe(true);
  });

  it("lives under its own key", () => {
    expect(CAPO_PREFS_STORAGE_KEY).toBe("songbook.capoWays.v1");
  });
});
