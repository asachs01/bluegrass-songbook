import { describe, it, expect } from "vitest";
import { CHARTS, findCharts } from "./charts";
import { ANGELINE } from "./charts/fixtures";
import type { Chart } from "./charts/types";
import { searchSongbook, songbookLetters, songLetters, songsUnder } from "./songbook";

const titled = (title: string): Chart => ({
  ...ANGELINE,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
});

describe("filing songs under letters", () => {
  it("files a title under its first letter", () => {
    expect(songLetters("Old Home Place")).toEqual(["O"]);
  });

  // A title said with its "A" should be found either way.
  it("files an A or The title under both letters", () => {
    expect(songLetters("A Hundred Years From Now")).toEqual(["A", "H"]);
    expect(songLetters("The Prisoner's Song")).toEqual(["P", "T"]);
  });

  it("skips a leading quote mark, and keeps a digit", () => {
    expect(songLetters("'Til the End")).toEqual(["T"]);
    expect(songLetters("1952 Vincent")).toEqual(["1"]);
  });

  it("lists a letter's songs in filing order", () => {
    const charts = [
      "Are You Missing Me", "A Hundred Years From Now", "Angeline the Baker", "Old Home Place",
    ].map(titled);
    expect(songbookLetters(charts)).toEqual(["A", "H", "O"]);
    expect(songsUnder("A", charts).map((c) => c.title)).toEqual(
      ["Angeline the Baker", "Are You Missing Me", "A Hundred Years From Now"],
    );
  });

  // No count of songs or letters: adding a song must not fail a test.
  it("leaves no shipped song without a letter", () => {
    const listed = new Set(
      songbookLetters(CHARTS).flatMap((l) => songsUnder(l, CHARTS).map((c) => c.slug)),
    );
    expect(listed.size).toBe(CHARTS.length);
  });

  it("has letters to show for the shipped songs", () => {
    expect(songbookLetters(CHARTS).length).toBeGreaterThan(0);
  });
});

// The titles are copied from the book so the cases read as what is said at a
// jam; they are fixtures, so a shipped chart changing fails nothing.
const BOOK = [
  "Old Home Place", "Wabash Cannonball", "Sitting on Top of the World",
  "Riding On That Midnight Train", "Bringing in the Georgia Mail",
  "Roll in My Sweet Baby's Arms", "Keep on the Sunny Side", "Man of Constant Sorrow",
  "Blue Moon of Kentucky", "Little Girl of Mine in Tennessee", "Little Maggie",
  "Little Georgia Rose", "Raleigh and Spencer", "Katy Daly", "Farther Along",
  "Ole Slew Foot", "My Rose of Old Kentucky", "Hot Corn, Cold Corn",
  "Will the Circle Be Unbroken", "How Mountain Girls Can Love", "Love Please Come Home",
  "Cabin in Caroline", "A Hundred Years From Now", "I'll Fly Away",
].map(titled);
const asked = (query: string) => searchSongbook(query, BOOK).songs.map((c) => c.title);

describe("searching the songbook", () => {
  // The first rule is the plain one, so nothing that works now can change.
  it("answers exactly as findCharts does when a run of the typed text is in a title", () => {
    for (const query of ["circle", "home place", "ill fly", "I'll fly away", "little"]) {
      expect(searchSongbook(query, BOOK)).toEqual({ songs: findCharts(query, BOOK), closest: false });
    }
  });

  it("gives every shipped title back as itself, as findCharts does", () => {
    for (const c of CHARTS) {
      expect(searchSongbook(c.title, CHARTS), c.title).toEqual({
        songs: findCharts(c.title, CHARTS),
        closest: false,
      });
    }
  });

  it("finds a title said with a leading The", () => {
    expect(asked("the old home place")).toEqual(["Old Home Place"]);
    expect(asked("the wabash cannonball")).toEqual(["Wabash Cannonball"]);
  });

  it("finds a title said with a dropped g", () => {
    expect(asked("sittin on top of the world")).toEqual(["Sitting on Top of the World"]);
    expect(asked("sittin' on top of the world")).toEqual(["Sitting on Top of the World"]);
    expect(asked("ridin on that midnight train")).toEqual(["Riding On That Midnight Train"]);
    expect(asked("bringin in the georgia mail")).toEqual(["Bringing in the Georgia Mail"]);
  });

  it("finds a title with a word skipped or an extra filler word", () => {
    expect(asked("circle unbroken")).toEqual(["Will the Circle Be Unbroken"]);
    expect(asked("sweet baby arms")).toEqual(["Roll in My Sweet Baby's Arms"]);
    expect(asked("i am a man of constant sorrow")).toEqual(["Man of Constant Sorrow"]);
    expect(asked("blue moon of ky")).toEqual(["Blue Moon of Kentucky"]);
    expect(asked("raleigh & spencer")).toEqual(["Raleigh and Spencer"]);
  });

  it("does not call a plain match the closest", () => {
    for (const query of ["the old home place", "circle unbroken", "circle"]) {
      expect(searchSongbook(query, BOOK).closest, query).toBe(false);
    }
  });

  // No title holds every word, so the song sharing the most letters comes back
  // alone and the answer says it is a guess.
  it("falls back to the closest title, and says so", () => {
    for (const [query, title] of [
      ["keep on the sunny side of life", "Keep on the Sunny Side"],
      ["katie daly", "Katy Daly"],
      ["further along", "Farther Along"],
      ["rolling in my sweet baby's arms", "Roll in My Sweet Baby's Arms"],
      ["little girl of mine in tn", "Little Girl of Mine in Tennessee"],
      ["old slewfoot", "Ole Slew Foot"],
    ]) {
      expect(searchSongbook(query, BOOK), query).toMatchObject({ closest: true });
      expect(asked(query), query).toEqual([title]);
    }
  });

  it("lists tied closest titles in filing order", () => {
    // "little" alone is found by the first rule; "little zzzz" ties the three Littles at 6 letters.
    expect(asked("little zzzz")).toEqual([
      "Little Georgia Rose", "Little Girl of Mine in Tennessee", "Little Maggie",
    ]);
  });

  it("finds nothing for a title that is not in the book", () => {
    for (const query of ["zzz", "qwerty", "let it be"]) {
      expect(searchSongbook(query, BOOK), query).toEqual({ songs: [], closest: false });
    }
  });

  it("finds nothing from filler words or short fragments alone", () => {
    for (const query of ["my an", "he zzz", "of a", "", "   ", "'"]) {
      expect(asked(query), JSON.stringify(query)).toEqual([]);
    }
  });
});

// A search that is not typed like the title still finds the song, or says
// nothing was found: it never throws and never shows a wrong song for noise.
describe("a forgiving search over the shipped songs", () => {
  const titles = (query: string) => searchSongbook(query, CHARTS).songs.map((c) => c.title);

  it("finds I'll Fly Away however it is typed", () => {
    for (const query of ["ill fly", "I'LL FLY", "  ill fly  ", "I'll Fly Away"]) {
      expect(titles(query), JSON.stringify(query)).toEqual(["I'll Fly Away"]);
    }
  });

  it("finds nothing, without throwing, for text that is only punctuation", () => {
    for (const query of ["!!!", "...", "'", "—", "   "]) {
      expect(searchSongbook(query, CHARTS), JSON.stringify(query)).toEqual({ songs: [], closest: false });
    }
  });
});
