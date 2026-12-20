import { describe, it, expect } from "vitest";
import {
  addSong, emptySetlist, mergeSongs, moveSong, parseSetlist, pastedKey, removeSong, replaceSongs,
  serializeSetlist, setSongKey, SETLIST_STORAGE_KEY, type PastedSong, type Setlist,
} from "./setlist";

const KNOWN = new Set(["chart:a", "chart:b", "chart:c", "chart:d"]);
const list = (...ids: string[]): Setlist => ({
  schemaVersion: 1,
  entries: ids.map((id) => ({ id, key: "G" as const })),
});
const ids = (s: Setlist) => s.entries.map((e) => e.id);

describe("storage identity", () => {
  it("has its own key", () => {
    expect(SETLIST_STORAGE_KEY).toBe("songbook.setlist.v1");
  });
});

describe("parseSetlist", () => {
  it("reads back what serializeSetlist wrote", () => {
    const s = setSongKey(list("chart:a", "chart:b"), "chart:b", "Bb");
    expect(parseSetlist(serializeSetlist(s), KNOWN)).toEqual(s);
  });

  // Bad storage reads as the valid part, or empty, and never throws.
  it("reads nothing, garbage and the wrong shape as an empty list", () => {
    for (const raw of [null, "", "{not json", "[]", "null", "42", '{"schemaVersion":2,"entries":[]}',
      '{"schemaVersion":1}', '{"schemaVersion":1,"entries":"x"}']) {
      expect(parseSetlist(raw, KNOWN)).toEqual(emptySetlist());
    }
  });

  it("drops an entry with a non-string id or a key that is not a key", () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      entries: [{ id: 7, key: "G" }, { id: "chart:a", key: "H" }, { id: "chart:b", key: "A" }, null],
    });
    expect(parseSetlist(raw, KNOWN).entries).toEqual([{ id: "chart:b", key: "A" }]);
  });

  it("drops an id the manifest no longer has", () => {
    const raw = serializeSetlist(list("chart:a", "chart:gone", "chart:b"));
    expect(ids(parseSetlist(raw, KNOWN))).toEqual(["chart:a", "chart:b"]);
  });

  it("keeps the first of a duplicated id", () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      entries: [{ id: "chart:a", key: "A" }, { id: "chart:b", key: "G" }, { id: "chart:a", key: "D" }],
    });
    expect(parseSetlist(raw, KNOWN).entries).toEqual([
      { id: "chart:a", key: "A" }, { id: "chart:b", key: "G" },
    ]);
  });
});

describe("addSong", () => {
  it("appends with the given key", () => {
    expect(addSong(list("chart:a"), "chart:b", "D").entries).toEqual([
      { id: "chart:a", key: "G" }, { id: "chart:b", key: "D" },
    ]);
  });

  // A song already in the list is not added twice.
  it("leaves the list unchanged when the song is already in it", () => {
    const s = list("chart:a");
    expect(addSong(s, "chart:a", "D")).toBe(s);
  });

  it("does not mutate its input", () => {
    const s = list("chart:a");
    addSong(s, "chart:b", "D");
    expect(ids(s)).toEqual(["chart:a"]);
  });
});

describe("removeSong", () => {
  it("removes one entry", () => {
    expect(ids(removeSong(list("chart:a", "chart:b"), "chart:a"))).toEqual(["chart:b"]);
  });

  it("leaves the list unchanged for an id that is not in it", () => {
    const s = list("chart:a");
    expect(removeSong(s, "chart:zzz")).toBe(s);
  });
});

describe("moveSong", () => {
  it("swaps with the neighbour", () => {
    const s = list("chart:a", "chart:b", "chart:c");
    expect(ids(moveSong(s, "chart:b", -1))).toEqual(["chart:b", "chart:a", "chart:c"]);
    expect(ids(moveSong(s, "chart:b", 1))).toEqual(["chart:a", "chart:c", "chart:b"]);
  });

  it("is a no-op at either end, and for an unknown id", () => {
    const s = list("chart:a", "chart:b");
    expect(moveSong(s, "chart:a", -1)).toBe(s);
    expect(moveSong(s, "chart:b", 1)).toBe(s);
    expect(moveSong(s, "chart:zzz", 1)).toBe(s);
  });
});

describe("setSongKey", () => {
  it("changes one entry only", () => {
    const next = setSongKey(list("chart:a", "chart:b"), "chart:a", "A");
    expect(next.entries).toEqual([{ id: "chart:a", key: "A" }, { id: "chart:b", key: "G" }]);
  });

  it("returns the same list when the key is unchanged or the song is absent", () => {
    const l = list("chart:a", "chart:b");
    expect(setSongKey(l, "chart:a", "G")).toBe(l);
    expect(setSongKey(l, "chart:zzz", "A")).toBe(l);
  });
});

const pasted = (id: string, key?: PastedSong["key"]): PastedSong => ({ id, key, defaultKey: "C" });
const keyed = (s: Setlist) => s.entries.map((e) => `${e.id.slice(6)} ${e.key}`);

describe("pastedKey", () => {
  const mine = list("chart:a");
  it("takes the post's key, else the one you had, else the chart's", () => {
    expect(pastedKey(mine, pasted("chart:a", "A"))).toBe("A");
    expect(pastedKey(mine, pasted("chart:a"))).toBe("G");
    expect(pastedKey(mine, pasted("chart:b"))).toBe("C");
  });
});

describe("replaceSongs", () => {
  it("makes the list exactly the post, in its order", () => {
    const next = replaceSongs(list("chart:a", "chart:b"), [pasted("chart:c", "A"), pasted("chart:a")]);
    expect(keyed(next)).toEqual(["c A", "a G"]);
  });

  // Nothing matched must never wipe the list.
  it("returns the same list for no songs, or for the list it already has", () => {
    const l = list("chart:a", "chart:b");
    expect(replaceSongs(l, [])).toBe(l);
    expect(replaceSongs(l, [pasted("chart:a"), pasted("chart:b", "G")])).toBe(l);
  });
});

describe("mergeSongs", () => {
  it("keeps your songs in place, gives them the post's keys and adds the rest at the end", () => {
    const next = mergeSongs(list("chart:a", "chart:b"), [pasted("chart:c"), pasted("chart:a", "D")]);
    expect(keyed(next)).toEqual(["a D", "b G", "c C"]);
  });

  it("returns the same list when the post changes nothing", () => {
    const l = list("chart:a", "chart:b");
    expect(mergeSongs(l, [pasted("chart:b"), pasted("chart:a", "G")])).toBe(l);
    expect(mergeSongs(l, [])).toBe(l);
  });
});

describe("size", () => {
  // References only, under 1-2 KB. Fifty songs is the whole catalogue.
  it("keeps fifty songs under 2 KB", () => {
    const fifty = Array.from({ length: 50 }, (_, i) => `chart:song-number-${i}`);
    expect(serializeSetlist(list(...fifty)).length).toBeLessThan(2048);
  });
});
