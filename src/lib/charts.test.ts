import { describe, it, expect } from "vitest";
import { CHARTS, chartById, chartBySlug, chartId, findCharts, songNeighbours } from "./charts";
import { ANGELINE } from "./charts/fixtures";
import { chartInKey } from "./charts/inKey";
import { KEYS } from "./pitch";
import type { Chart } from "./charts/types";

const chart = (title: string, slug: string): Chart => ({ ...ANGELINE, title, slug });
const CATALOGUE: Chart[] = [
  chart("Wabash Cannonball", "wabash-cannonball"),
  chart("A Hundred Years From Now", "a-hundred-years-from-now"),
  chart("I'll Fly Away", "ill-fly-away"),
  chart("Hot Corn, Cold Corn", "hot-corn-cold-corn"),
  chart("The Rocky Road", "the-rocky-road"),
];

describe("chartId", () => {
  it("prefixes the slug", () => {
    expect(chartId("angeline-the-baker")).toBe("chart:angeline-the-baker");
  });
});

describe("the shipped manifest", () => {
  it("resolves every chart by slug and by id", () => {
    for (const c of CHARTS) {
      expect(chartBySlug(c.slug)).toBe(c);
      expect(chartById(chartId(c.slug))).toBe(c);
    }
  });

  // The loop above is silent over an empty manifest, so say that it is not one.
  // No count: a count taxes every chart added after it.
  it("ships charts, with distinct slugs and titles", () => {
    expect(CHARTS.length).toBeGreaterThan(0);
    expect(new Set(CHARTS.map((c) => c.slug)).size).toBe(CHARTS.length);
    expect(new Set(CHARTS.map((c) => c.title)).size).toBe(CHARTS.length);
  });

  // The chart names its chords in numerals, so a bad numeral only shows when a
  // key is chosen. Render every chart in every key: none throws, and each chord
  // is a letter, an optional accidental, an optional "m" and an optional "7".
  it("renders every chart in every key as chord names", () => {
    for (const c of CHARTS) {
      for (const key of KEYS) {
        for (const section of chartInKey(c, key)) {
          for (const chord of section.bars.flat()) {
            expect(chord, `${c.slug} in ${key}`).toMatch(/^[A-G][b#]?m?7?$/);
          }
        }
      }
    }
  });

  // An unknown slug or id is a miss, never a throw.
  it("misses an unknown slug and an unknown id", () => {
    expect(chartBySlug("not-a-song")).toBeUndefined();
    expect(chartById("chart:nope")).toBeUndefined();
  });
});

describe("findCharts", () => {
  it("returns every chart for an empty query, alphabetical ignoring a leading A or The", () => {
    expect(findCharts("", CATALOGUE).map((c) => c.slug)).toEqual([
      "hot-corn-cold-corn",
      "a-hundred-years-from-now",
      "ill-fly-away",
      "the-rocky-road",
      "wabash-cannonball",
    ]);
  });

  it("matches a substring, ignoring case", () => {
    expect(findCharts("WABASH", CATALOGUE).map((c) => c.slug)).toEqual(["wabash-cannonball"]);
  });

  // Typing on a phone at a jam is sloppy: no apostrophes, no commas.
  it("ignores punctuation and apostrophes on both sides", () => {
    expect(findCharts("ill fly", CATALOGUE).map((c) => c.slug)).toEqual(["ill-fly-away"]);
    expect(findCharts("hot corn cold", CATALOGUE).map((c) => c.slug)).toEqual(["hot-corn-cold-corn"]);
    expect(findCharts("I'LL", CATALOGUE).map((c) => c.slug)).toEqual(["ill-fly-away"]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(findCharts("zzz", CATALOGUE)).toEqual([]);
  });
});

describe("songNeighbours", () => {
  const entries = ["wabash-cannonball", "ill-fly-away", "the-rocky-road"].map((s) => ({ id: chartId(s) }));
  const resolve = (id: string) => CATALOGUE.find((c) => chartId(c.slug) === id);

  it("gives the previous and next slug and a zero-based position in the middle", () => {
    expect(songNeighbours(entries, "ill-fly-away", resolve)).toEqual({
      prevSlug: "wabash-cannonball", nextSlug: "the-rocky-road", position: { index: 1, total: 3 },
    });
  });

  // No Prev on the first song, no Next on the last.
  it("has no prev on the first song and no next on the last", () => {
    expect(songNeighbours(entries, "wabash-cannonball", resolve)).toEqual({
      nextSlug: "ill-fly-away", position: { index: 0, total: 3 },
    });
    expect(songNeighbours(entries, "the-rocky-road", resolve)).toEqual({
      prevSlug: "ill-fly-away", position: { index: 2, total: 3 },
    });
  });

  it("gives nothing for a song that is not in the list", () => {
    expect(songNeighbours(entries, "angeline-the-baker", resolve)).toEqual({});
  });

  it("leaves a side out when its neighbour's chart cannot be found", () => {
    const gone = [{ id: "chart:gone" }, ...entries];
    expect(songNeighbours(gone, "wabash-cannonball", resolve).prevSlug).toBeUndefined();
  });
});
