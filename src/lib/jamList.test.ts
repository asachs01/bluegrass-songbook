import { describe, it, expect } from "vitest";
import {
  buildJamList, checkJamList, dateWarning, isJamDate, jamLabel, listId, refusal, type JamList,
} from "./jamList";
import { ANGELINE, MINOR_SONG } from "./charts/fixtures";
import type { Chart } from "./charts/types";

const CHARTS: Chart[] = [
  { ...MINOR_SONG, slug: "shady-grove" },
  { ...ANGELINE, slug: "angeline-the-baker" },
];
const KNOWN = new Set(CHARTS.map((c) => c.slug));
const LIST: JamList = {
  jam: "2026-12-27",
  songs: [
    { slug: "shady-grove", key: "A" },
    { slug: "angeline-the-baker", key: "D" },
  ],
};
const problems = (raw: unknown): string => {
  const result = checkJamList(raw, KNOWN);
  return result.ok ? "" : result.problems.join("\n");
};

describe("isJamDate", () => {
  it.each(["2026-12-27", "2028-02-29"])("accepts the real date %s", (value) => {
    expect(isJamDate(value)).toBe(true);
  });

  it.each(["2026-02-30", "2026-13-01", "2026-12-32", "26-12-27", "2026-12-27 ", "", "Dec 27"])(
    "rejects %j",
    (value) => {
      expect(isJamDate(value)).toBe(false);
    },
  );
});

describe("jamLabel", () => {
  it("names the jam by month and day", () => {
    expect(jamLabel("2026-12-27")).toBe("Jam of Dec 27");
    expect(jamLabel("2027-01-03")).toBe("Jam of Jan 3");
  });

  it("reads back a value that is not a date, rather than throwing", () => {
    expect(jamLabel("not a date")).toBe("Jam of not a date");
  });
});

describe("listId", () => {
  it("is the same for the same list", () => {
    expect(listId(LIST)).toBe(listId({ jam: LIST.jam, songs: [...LIST.songs] }));
  });

  it("changes with a key, with the date and with the order", () => {
    const base = listId(LIST);
    expect(listId({ ...LIST, songs: [{ slug: "shady-grove", key: "G" }, LIST.songs[1]] })).not.toBe(base);
    expect(listId({ ...LIST, jam: "2027-01-03" })).not.toBe(base);
    expect(listId({ ...LIST, songs: [LIST.songs[1], LIST.songs[0]] })).not.toBe(base);
  });
});

describe("checkJamList", () => {
  it("accepts a valid list and the empty list, and returns them unchanged", () => {
    expect(checkJamList(LIST, KNOWN)).toEqual({ ok: true, list: LIST });
    const empty: JamList = { jam: null, songs: [] };
    expect(checkJamList(empty, KNOWN)).toEqual({ ok: true, list: empty });
  });

  it("rejects a song the app has no chart for, naming it", () => {
    expect(problems({ jam: "2026-12-27", songs: [{ slug: "no-such-song", key: "G" }] })).toContain("no-such-song");
  });

  it("rejects the same song twice, naming it", () => {
    const twice = { jam: "2026-12-27", songs: [LIST.songs[0], LIST.songs[0]] };
    expect(problems(twice)).toContain("shady-grove");
    expect(problems(twice)).toContain("twice");
  });

  it("rejects a key that is not one of the twelve, naming the song", () => {
    const bad = { jam: "2026-12-27", songs: [{ slug: "shady-grove", key: "H" }] };
    expect(problems(bad)).toContain("shady-grove");
  });

  it("rejects a date that is not a real day", () => {
    expect(problems({ ...LIST, jam: "2026-02-30" })).toContain("2026-02-30");
  });

  it("rejects songs with no date to say which jam they are for", () => {
    expect(problems({ jam: null, songs: LIST.songs })).toContain("date");
  });

  it("reports every problem, not the first", () => {
    const worse = { jam: "2026-02-30", songs: [{ slug: "no-such-song", key: "H" }] };
    const text = problems(worse);
    expect(text).toContain("2026-02-30");
    expect(text).toContain("no-such-song");
  });

  it.each([
    null,
    "x",
    [],
    {},
    { jam: "2026-12-27" },
    { jam: 5, songs: [] },
    { jam: null, songs: "x" },
    { jam: "2026-12-27", songs: [null] },
  ])("rejects the non-list %j", (raw) => {
    expect(checkJamList(raw, KNOWN).ok).toBe(false);
  });
});

describe("buildJamList", () => {
  // An invented post: some talk, then songs, one with no key and one the app lacks.
  const POST =
    "Plans for Sunday, bring a capo.\n\nShady Grove — A\nAngeline the Baker\nA Made Up Tune — D\nsee you there\n";

  it("reads the songs in the post's order, giving a song with no key its chart's default", () => {
    const { list } = buildJamList(POST, "2026-12-27", CHARTS);
    expect(list).toEqual({
      jam: "2026-12-27",
      songs: [
        { slug: "shady-grove", key: "A" },
        { slug: "angeline-the-baker", key: ANGELINE.defaultKey },
      ],
    });
  });

  it("names a title that has a key but no chart", () => {
    expect(buildJamList(POST, "2026-12-27", CHARTS).missing).toEqual(["A Made Up Tune"]);
  });

  it("reads a post with Windows line endings", () => {
    const { list } = buildJamList("Shady Grove — A\r\nAngeline the Baker — D\r\n", "2026-12-27", CHARTS);
    expect(list.songs.map((s) => s.key)).toEqual(["A", "D"]);
  });

  it("does not report a title with no key and no chart: it reads as talk", () => {
    const built = buildJamList("Some Talk Line\nShady Grove — A\n", "2026-12-27", CHARTS);
    expect(built.missing).toEqual([]);
    expect(built.list.songs).toHaveLength(1);
  });

  // What the maintainer is shown beside the list, so a short or odd list is never a quiet one.
  describe("what it assumed or set aside", () => {
    it("names the songs whose key the post did not give", () => {
      expect(buildJamList(POST, "2026-12-27", CHARTS).assumed).toEqual(["angeline-the-baker"]);
    });

    it("names a song listed twice, once, and keeps its first listing", () => {
      const post = "Shady Grove — A\nAngeline the Baker — D\nShady Grove — G\nshady grove — E\n";
      const built = buildJamList(post, "2026-12-27", CHARTS);
      expect(built.repeated).toEqual(["Shady Grove"]);
      expect(built.list.songs).toEqual([
        { slug: "shady-grove", key: "A" },
        { slug: "angeline-the-baker", key: "D" },
      ]);
    });

    it("returns the lines read as talk, trimmed, in the post's order, without blank lines or songs", () => {
      // The missing-chart line and both songs are read as something, so none of them is talk.
      expect(buildJamList(POST, "2026-12-27", CHARTS).talk).toEqual([
        "Plans for Sunday, bring a capo.",
        "see you there",
      ]);
    });

    it("reads a real title in an odd shape as talk, and says so", () => {
      const built = buildJamList("Shady Grove — A\nAngeline the Baker in D\n", "2026-12-27", CHARTS);
      expect(built.list.songs).toHaveLength(1);
      expect(built.talk).toEqual(["Angeline the Baker in D"]);
    });

    it("reads a numbered post that keys each song in brackets, with nothing assumed", () => {
      const post = "The list for the jam on 12/29/26.\n\n1. Shady Grove (A)\n2. Angeline the Baker (D) (slow)\n";
      const built = buildJamList(post, "2026-12-29", CHARTS);
      expect(built.list.songs).toEqual([
        { slug: "shady-grove", key: "A" },
        { slug: "angeline-the-baker", key: "D" },
      ]);
      expect([built.assumed, built.repeated, built.missing]).toEqual([[], [], []]);
      expect(built.talk).toEqual(["The list for the jam on 12/29/26."]);
    });

    it("has nothing to report for a clean post", () => {
      const built = buildJamList("Shady Grove — A\nAngeline the Baker — D\n", "2026-12-27", CHARTS);
      expect([built.assumed, built.repeated, built.talk]).toEqual([[], [], []]);
    });
  });
});

describe("refusal", () => {
  const ok = buildJamList("Shady Grove — A\n", "2026-12-27", CHARTS);
  const withMissing = buildJamList("Shady Grove — A\nA Made Up Tune — D\n", "2026-12-27", CHARTS);

  it("refuses a post with no songs in it", () => {
    expect(refusal(buildJamList("See you Sunday\n", "2026-12-27", CHARTS), false)).toContain("No songs found");
  });

  it("refuses a missing chart unless told to go on, and says how", () => {
    const message = refusal(withMissing, false) ?? "";
    expect(message).toContain("Not in the app yet: A Made Up Tune");
    expect(message).toContain("--allow-missing");
    expect(refusal(withMissing, true)).toBeNull();
  });

  it("lets a clean post through", () => {
    expect(refusal(ok, false)).toBeNull();
  });
});

describe("dateWarning", () => {
  const TODAY = "2026-12-23";

  it.each([
    ["today", "2026-12-23"],
    ["tomorrow", "2026-12-24"],
    ["next week", "2026-12-30"],
    ["the last day of the window, 60 days ahead", "2027-02-21"],
  ])("says nothing for %s", (_name, jam) => {
    expect(dateWarning(jam, TODAY)).toBeNull();
  });

  it("warns about a date in the past, in days", () => {
    expect(dateWarning("2026-12-22", TODAY)).toBe("2026-12-22 is 1 day ago. Check it is the jam's date.");
    expect(dateWarning("2026-12-13", TODAY)).toBe("2026-12-13 is 10 days ago. Check it is the jam's date.");
  });

  it("warns about a date more than 60 days ahead, in days", () => {
    expect(dateWarning("2027-02-22", TODAY)).toBe("2027-02-22 is 61 days ahead. Check it is the jam's date.");
  });

  // The usual typo: the wrong year.
  it("catches a year that is off by one", () => {
    expect(dateWarning("2025-12-29", TODAY)).toContain("days ago");
    expect(dateWarning("2027-12-29", TODAY)).toContain("days ahead");
  });

  // Days are counted through UTC, so a change of clocks cannot add one or drop one.
  it("counts whole days across a change of clocks", () => {
    expect(dateWarning("2027-03-15", "2027-03-14")).toBeNull();
    expect(dateWarning("2027-05-14", "2027-03-14")).toBe("2027-05-14 is 61 days ahead. Check it is the jam's date.");
  });

  it("says nothing when it cannot tell, rather than get in the way of a list", () => {
    expect(dateWarning("Dec 27", TODAY)).toBeNull();
    expect(dateWarning("2026-12-27", "not a day")).toBeNull();
  });
});
