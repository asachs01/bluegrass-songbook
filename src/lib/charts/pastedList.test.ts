import { describe, it, expect } from "vitest";
import { CHARTS } from "../charts";
import { ANGELINE } from "./fixtures";
import { readPastedList } from "./pastedList";
import type { Chart } from "./types";

const chart = (title: string, slug: string): Chart => ({ ...ANGELINE, title, slug });
const OWN = [
  chart("Old Home Place", "old-home-place"),
  chart("Big Eyed Rabbit", "big-eyed-rabbit"),
  chart("Blue Ridge Cabin Home", "blue-ridge-cabin-home"),
  chart("Hot Corn, Cold Corn", "hot-corn-cold-corn"),
];
const read = (text: string, charts: readonly Chart[] = OWN) => readPastedList(text, charts);
const found = (text: string) => read(text).songs.map((s) => [s.chart.slug, s.key]);

/**
 * The shape of a jam leader's post: a greeting, then "Title — Key". Invented, not
 * copied: the leader's own words stay out of this public repository.
 */
const POST = `Jam on Sunday at 6, and bring a capo if you have one. Songs are below, tell me if you want one.

Dark Hollow — G
Blue Night — E
Cabin in Caroline — D
Blue Moon of Kentucky — Bb
A Hundred Years From Now — A
Are You Missing Me — C
Bury Me Beneath the Willow — G
Blues Stay Away From Me — D
`;

describe("readPastedList", () => {
  it("reads a post against the shipped charts, in its order and keys", () => {
    const { songs, missing } = read(POST, CHARTS);
    expect(songs.map((s) => `${s.chart.title} ${s.key}`)).toEqual([
      "Dark Hollow G",
      "Blue Night E",
      "Cabin in Caroline D",
      "Blue Moon of Kentucky Bb",
      "A Hundred Years From Now A",
      "Are You Missing Me C",
      "Bury Me Beneath the Willow G",
      "Blues Stay Away From Me D",
    ]);
    expect(missing).toEqual([]);
  });

  it("ignores capitals, commas and a leading The", () => {
    expect(found("the old home place — g\nhot corn cold corn — C")).toEqual([
      ["old-home-place", "G"],
      ["hot-corn-cold-corn", "C"],
    ]);
  });

  it("splits on an en dash or a spaced hyphen, and keeps a hyphenated title whole", () => {
    expect(found("Old Home Place – A\nBig-Eyed Rabbit - D")).toEqual([
      ["old-home-place", "A"],
      ["big-eyed-rabbit", "D"],
    ]);
  });

  it.each([
    ["Bb", "Bb"],
    ["B flat", "Bb"],
    ["A#", "Bb"],
    ["C sharp", "C#"],
    ["F#m", "F#"],
    ["Am", "A"],
    ["E minor", "E"],
    ["G (Sam sings)", "G"],
    ["G - Sam", "G"],
  ])("reads the key %j as %s", (written, key) => {
    expect(found(`Old Home Place — ${written}`)).toEqual([["old-home-place", key]]);
  });

  // A later post wrote the key in brackets after the title, with a note after it: "7. Title (G) (slow)".
  describe("a key in brackets after the title", () => {
    it("reads the key, whatever else comes before or after it", () => {
      expect(found("1. Old Home Place (G)\n2. **Big Eyed Rabbit** (A) (slow)\n- Hot Corn, Cold Corn (C)")).toEqual([
        ["old-home-place", "G"],
        ["big-eyed-rabbit", "A"],
        ["hot-corn-cold-corn", "C"],
      ]);
    });

    it.each([
      ["Bb", "Bb"],
      ["F#m", "F#"],
      ["E minor", "E"],
    ])("reads the bracketed key %j as %s", (written, key) => {
      expect(found(`Old Home Place (${written})`)).toEqual([["old-home-place", key]]);
    });

    // Only a capital A to G that stands as a key is one: a note, a name or a lone small letter is not.
    it("leaves a bracketed note that is not a key to the caller", () => {
      expect(found("Old Home Place (slow)\nBig Eyed Rabbit (Fine)\nBlue Ridge Cabin Home (Dave sings)\nHot Corn, Cold Corn (a)")).toEqual([
        ["old-home-place", undefined],
        ["big-eyed-rabbit", undefined],
        ["blue-ridge-cabin-home", undefined],
        ["hot-corn-cold-corn", undefined],
      ]);
    });

    it("names a keyed title it has no chart for, once, and matches a whole title only", () => {
      expect(read("Salt Creek (A)\nSalt Creek (A)\nCabin Home (G)")).toEqual({
        songs: [],
        missing: ["Salt Creek", "Cabin Home"],
      });
    });

    it("lets a key after a dash win over one in brackets", () => {
      expect(found("Old Home Place — G (A)")).toEqual([["old-home-place", "G"]]);
    });
  });

  it("sheds list numbers, bullets and Discord's bold", () => {
    expect(found("1. **Old Home Place** — G\n- Big Eyed Rabbit — A\n• __Blue Ridge Cabin Home__ — D")).toEqual([
      ["old-home-place", "G"],
      ["big-eyed-rabbit", "A"],
      ["blue-ridge-cabin-home", "D"],
    ]);
  });

  it("takes a known title with no key, and leaves the key to the caller", () => {
    expect(found("Old Home Place")).toEqual([["old-home-place", undefined]]);
  });

  it("names a keyed song it has no chart for, and skips talk", () => {
    const { songs, missing } = read("Jam this week - everyone welcome\nSalt Creek — A\nOld Home Place — G\nSee you there");
    expect(songs).toHaveLength(1);
    expect(missing).toEqual(["Salt Creek"]);
  });

  // "Cabin Home" is not "Blue Ridge Cabin Home": a wrong chart is worse than none.
  it("matches a whole title only", () => {
    expect(read("Cabin Home — G")).toEqual({ songs: [], missing: ["Cabin Home"] });
  });

  it("keeps the first of a song listed twice, and names a missing one once", () => {
    const { songs, missing } = read("Old Home Place — G\nOld Home Place — A\nSalt Creek — A\nSalt Creek — A");
    expect(songs.map((s) => s.key)).toEqual(["G"]);
    expect(missing).toEqual(["Salt Creek"]);
  });

  it("finds nothing in an empty box", () => {
    expect(read("")).toEqual({ songs: [], missing: [] });
  });
});

// A paste is whatever someone copied. Odd text finds what it can, never throws,
// and a keyed song with no chart is reported, not dropped. A line with no key
// and no chart is talk, which is how a greeting is told from a song.
describe("odd pastes", () => {
  it("finds nothing in blank lines and spaces", () => {
    expect(read("\n\n   \n\t\n")).toEqual({ songs: [], missing: [] });
    expect(read("\r\n\r\n")).toEqual({ songs: [], missing: [] });
  });

  it("does not throw on a separator with no title or no key", () => {
    expect(() => read("— Bb")).not.toThrow();
    expect(read("— Bb")).toEqual({ songs: [], missing: [] });
    expect(read("Old Home Place —")).toEqual({
      songs: [{ chart: OWN[0], key: undefined }],
      missing: [],
    });
  });

  it("reads a sharp key written with the sharp sign", () => {
    expect(found("Old Home Place — F#")).toEqual([["old-home-place", "F#"]]);
    expect(found("Old Home Place — F♯")).toEqual([["old-home-place", "F#"]]);
  });

  it("reports an unknown keyed title once, however many lines repeat it", () => {
    const text = Array.from({ length: 5000 }, () => "Salt Creek — A").join("\n");
    expect(read(text)).toEqual({ songs: [], missing: ["Salt Creek"] });
  });

  it("reads a very long post of mixed lines without trouble", () => {
    const lines = Array.from({ length: 2000 }, (_, i) =>
      i % 3 === 0 ? "Old Home Place — G" : i % 3 === 1 ? `Unknown Song ${i} — A` : "just talking",
    );
    const { songs, missing } = read(lines.join("\n"));
    expect(songs).toHaveLength(1);
    expect(missing).toHaveLength(667);
  });
});
