import { describe, it, expect } from "vitest";
import { KEY_PICKS_STORAGE_KEY, parseKeyPicks, serializeKeyPicks } from "./keyPicks";

describe("storage identity", () => {
  it("has its own key, never the old saved setlist's", () => {
    expect(KEY_PICKS_STORAGE_KEY).toBe("songbook.keyPicks.v1");
    expect(KEY_PICKS_STORAGE_KEY).not.toBe("songbook.setlist.v1");
  });
});

describe("parseKeyPicks", () => {
  it("reads back what serializeKeyPicks wrote, for the same list", () => {
    const picks = { "chart:a": "G" as const, "chart:b": "Bb" as const };
    expect(parseKeyPicks(serializeKeyPicks("L1", picks), "L1")).toEqual(picks);
  });

  // Last week's key changes must not show on this week's list.
  it("reads nothing for a record saved against another list", () => {
    expect(parseKeyPicks(serializeKeyPicks("L1", { "chart:a": "G" }), "L2")).toEqual({});
  });

  // Bad storage reads as nothing, and never throws: a crash at a jam is the worse loss.
  it("reads nothing, garbage and the wrong shape as no picks", () => {
    for (const raw of [
      null, "", "{not json", "[]", "null", "42",
      '{"schemaVersion":2,"list":"L1","picks":{}}',
      '{"schemaVersion":1,"list":"L1"}',
      '{"schemaVersion":1,"list":"L1","picks":[]}',
    ]) {
      expect(parseKeyPicks(raw, "L1"), String(raw)).toEqual({});
    }
  });

  it("keeps the picks that are real keys and drops the rest", () => {
    const raw = '{"schemaVersion":1,"list":"L1","picks":{"chart:a":"G","chart:b":"H","chart:c":5}}';
    expect(parseKeyPicks(raw, "L1")).toEqual({ "chart:a": "G" });
  });
});
