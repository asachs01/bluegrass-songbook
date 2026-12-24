import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AllSongs, SetlistPage, SetlistRows } from "./SetlistPage";
import { ANGELINE, MINOR_SONG } from "../lib/charts/fixtures";
import type { Chart } from "../lib/charts/types";
import type { Setlist } from "../lib/setlist";
import { escapeHtml } from "../lib/testHtml";

const angeline: Chart = { ...ANGELINE, slug: "angeline-the-baker" };
const shady: Chart = { ...MINOR_SONG, slug: "shady-grove" };
const flyaway: Chart = { ...ANGELINE, title: "I'll Fly Away", slug: "ill-fly-away" };
const CHARTS = [angeline, shady, flyaway];

const noop = () => {};
const list = (jam: string | null, ...entries: [string, "A" | "D" | "G"][]): Setlist => ({
  jam,
  entries: entries.map(([id, key]) => ({ id, key })),
});
const page = (setlist: Setlist, charts: readonly Chart[] = CHARTS) =>
  renderToStaticMarkup(<SetlistPage setlist={setlist} charts={charts} onOpen={noop} />);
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

  it("says there is no list yet, and points to the songs, when the list is empty", () => {
    const out = page(list(null));
    expect(out).toContain("No list yet. Browse for a song.");
    expect(out).toContain("Browse all songs");
    expect(out).not.toContain('class="setlist-row"');
  });

  // A song called that is not on the list: the whole songbook, but only when asked.
  it("lists every song to open only when asked", () => {
    const out = page(list("2026-12-27", ...TWO));
    expect(out).not.toContain("setlist-result-open");
    expect(out).toContain(
      '<button type="button" class="setlist-browse" aria-expanded="false">Browse all songs</button>',
    );
  });

  // The jam circle calls songs that are not on the list.
  it("links the songbook from its heading", () => {
    expect(page(list(null))).toContain('<a class="setlist-songbook" href="#/songbook">Songbook</a>');
  });

  it("says there are no songs yet when the catalogue is empty", () => {
    expect(page(list(null), [])).toContain("No songs are available yet");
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

describe("AllSongs", () => {
  const html = (inList: string[] = [], charts: readonly Chart[] = CHARTS) =>
    renderToStaticMarkup(<AllSongs charts={charts} inList={new Set(inList)} onOpen={noop} />);

  it("offers every song to open, and no way to add one", () => {
    const out = html();
    for (const title of ["Angeline the Baker", "Shady Grove", escapeHtml("I'll Fly Away")]) {
      expect(out).toContain(`class="setlist-result-open">${title}</button>`);
    }
    expect(out).not.toContain(">+</button>");
  });

  // Mid-jam the called song may already be on the list: say so, still open it.
  it("marks a song already in the list", () => {
    const out = html(["chart:angeline-the-baker"]);
    expect(out).toContain('class="setlist-result-open">Angeline the Baker</button>');
    expect(out.match(/<span class="setlist-inlist">In list<\/span>/g)).toHaveLength(1);
  });

  it("says there are no songs yet when the catalogue is empty", () => {
    expect(html([], [])).toContain("No songs are available yet");
  });
});
