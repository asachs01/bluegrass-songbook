import { describe, it, expect } from "vitest";
import type { JamList } from "./jamList";
import { setlistFrom } from "./setlist";

const LIST: JamList = {
  jam: "2026-12-27",
  songs: [
    { slug: "shady-grove", key: "A" },
    { slug: "angeline-the-baker", key: "D" },
  ],
};

describe("setlistFrom", () => {
  it("turns each song into a chart id with its key, in the list's order, and keeps the date", () => {
    expect(setlistFrom(LIST, {})).toEqual({
      jam: "2026-12-27",
      entries: [
        { id: "chart:shady-grove", key: "A" },
        { id: "chart:angeline-the-baker", key: "D" },
      ],
    });
  });

  it("shows the player's pick for that song only", () => {
    const { entries } = setlistFrom(LIST, { "chart:angeline-the-baker": "G" });
    expect(entries.map((e) => e.key)).toEqual(["A", "G"]);
  });

  it("never adds a song the list does not hold, however it came to be picked", () => {
    const { entries } = setlistFrom(LIST, { "chart:old-home-place": "B" });
    expect(entries.map((e) => e.id)).toEqual(["chart:shady-grove", "chart:angeline-the-baker"]);
  });

  it("is empty for an empty list, and keeps a missing date as null", () => {
    expect(setlistFrom({ jam: null, songs: [] }, {})).toEqual({ jam: null, entries: [] });
  });
});
