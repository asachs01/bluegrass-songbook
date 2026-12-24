import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SetlistPage, SetlistRows } from "./SetlistPage";
import { ANGELINE, MINOR_SONG } from "../lib/charts/fixtures";
import type { Chart } from "../lib/charts/types";
import type { Setlist } from "../lib/setlist";

const angeline: Chart = { ...ANGELINE, slug: "angeline-the-baker" };
const shady: Chart = { ...MINOR_SONG, slug: "shady-grove" };
const flyaway: Chart = { ...ANGELINE, title: "I'll Fly Away", slug: "ill-fly-away" };
const CHARTS = [angeline, shady, flyaway];

const list = (jam: string | null, ...entries: [string, "A" | "D" | "G"][]): Setlist => ({
  jam,
  entries: entries.map(([id, key]) => ({ id, key })),
});
const page = (setlist: Setlist, charts: readonly Chart[] = CHARTS) =>
  renderToStaticMarkup(<SetlistPage setlist={setlist} charts={charts} />);
const TWO: [string, "A" | "D"][] = [["chart:shady-grove", "A"], ["chart:angeline-the-baker", "D"]];

describe("SetlistPage", () => {
  it("lists each song in the list's order with its key label and a link to its screen", () => {
    const out = page(list("2026-12-27", ...TWO));
    const hrefs = [...out.matchAll(/href="(#\/setlist\/[^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(["#/setlist/shady-grove", "#/setlist/angeline-the-baker"]);
    // The minor chart's key reads "Am", the major one's "D".
    expect(out).toMatch(/Shady Grove<\/span><span class="setlist-key">Am</);
    expect(out).toMatch(/Angeline the Baker<\/span><span class="setlist-key">D</);
  });

  // A player has to tell this week's list from last week's.
  it("names the jam the list is for, under the heading, and says nothing when there is no date", () => {
    const out = page(list("2026-12-27", ...TWO));
    expect(out).toContain('<p class="setlist-jam">Jam of Dec 27</p>');
    expect(out.indexOf("<h1>")).toBeLessThan(out.indexOf("setlist-jam"));
    expect(page(list(null))).not.toContain("setlist-jam");
  });

  // The list is the maintainer's: a player finds a song, and nothing more.
  it("is read-only: no Edit, Remove, Move, add button or paste box", () => {
    const out = page(list("2026-12-27", ...TWO));
    for (const gone of [
      "setlist-edit", ">Edit<", 'aria-label="Remove ', 'aria-label="Move ',
      "setlist-result-add", "<textarea", "<dialog",
      // The browse list went with the search box: nothing here opens a song off the list.
      "setlist-browse", "Browse all songs", "setlist-result-open", "setlist-inlist",
    ]) {
      expect(out, gone).not.toContain(gone);
    }
    expect(out.toLowerCase()).not.toContain("paste");
  });

  // Nothing is added to the list, so nothing needs typing: the songbook is one tap away.
  it("has no search box", () => {
    for (const out of [page(list("2026-12-27", ...TWO)), page(list(null))]) {
      for (const gone of ['type="search"', "Find a song", "Type a title", "setlist-find"]) {
        expect(out, gone).not.toContain(gone);
      }
    }
  });

  it("skips an entry whose chart is gone, without crashing", () => {
    const out = page(list("2026-12-27", ["chart:gone", "G"], ["chart:angeline-the-baker", "D"]));
    expect(out).toContain("Angeline the Baker");
    expect(out.match(/class="setlist-row"/g)).toHaveLength(1);
  });

  it("says there is no list yet, and points to the Songbook, when the list is empty", () => {
    const out = page(list(null));
    expect(out).toContain("No list yet. Open the Songbook to find a song.");
    expect(out).not.toContain('class="setlist-row"');
  });

  // The jam circle calls songs that are not on the list: the Songbook is the one way to them.
  it("links the songbook from its heading, and offers no other way to a song", () => {
    const out = page(list("2026-12-27", ...TWO));
    expect(out).toContain('<a class="setlist-songbook" href="#/songbook">Songbook</a>');
    expect(out).not.toContain("<button");
  });

  it("says there are no songs yet when the catalogue is empty", () => {
    const out = page(list(null), []);
    expect(out).toContain("No songs are available yet");
    expect(out).not.toContain("No list yet");
  });
});

describe("SetlistRows", () => {
  it("is one link per song and nothing to press", () => {
    const rows = [
      { entry: { id: "chart:shady-grove", key: "A" as const }, chart: shady },
      { entry: { id: "chart:angeline-the-baker", key: "D" as const }, chart: angeline },
    ];
    const out = renderToStaticMarkup(<SetlistRows rows={rows} />);
    expect(out.match(/<a /g)).toHaveLength(2);
    expect(out).not.toContain("<button");
  });
});

