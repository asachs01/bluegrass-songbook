import { describe, it, expect } from "vitest";
import { CHARTS } from "../charts";
import { ANGELINE } from "./fixtures";
import { looksLikeList, readPastedList } from "./pastedList";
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

// Only a paste is asked, never typed text: a pasted list opens the preview, anything else is a search.
describe("looksLikeList", () => {
  it("takes the leader's whole post, message first, as a list", () => {
    expect(looksLikeList(POST)).toBe(true);
  });

  it("takes more than one line with something on it as a list, with or without keys", () => {
    expect(looksLikeList("Old Home Place\nBig Eyed Rabbit")).toBe(true);
    expect(looksLikeList("See you Tuesday\nBring a capo")).toBe(true);
    expect(looksLikeList("Old Home Place — G\r\nBig Eyed Rabbit — A")).toBe(true);
  });

  it("takes one line that reads 'Title — Key' as a list, whatever the dash", () => {
    expect(looksLikeList("Old Home Place — G")).toBe(true);
    expect(looksLikeList("Old Home Place – G")).toBe(true);
    expect(looksLikeList("Old Home Place - G")).toBe(true);
    expect(looksLikeList("**Old Home Place** — G")).toBe(true);
  });

  it("leaves a title being searched for alone, hyphenated or not", () => {
    for (const title of ["Old Home", "Big-Eyed Rabbit", "Hot Corn, Cold Corn", "The Old Home Place", "o"]) {
      expect(looksLikeList(title), title).toBe(false);
    }
  });

  it("leaves one line with a dash but no key alone", () => {
    expect(looksLikeList("Angeline — Dobro tune")).toBe(false);
    expect(looksLikeList("Old Home Place — ")).toBe(false);
  });

  it("counts a line only if something is on it", () => {
    expect(looksLikeList("")).toBe(false);
    expect(looksLikeList("  \n \n")).toBe(false);
    expect(looksLikeList("Old Home Place\n\n  \n")).toBe(false);
    expect(looksLikeList("Old Home Place\r\n")).toBe(false);
  });
});
