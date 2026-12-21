import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AddBox, AddResults, SetlistPage, SetlistRows } from "./SetlistPage";
import { ANGELINE, MINOR_SONG } from "../lib/charts/fixtures";
import type { Chart } from "../lib/charts/types";
import type { Setlist } from "../lib/setlist";
import { escapeHtml } from "../lib/testHtml";

const angeline: Chart = { ...ANGELINE, slug: "angeline-the-baker" };
const shady: Chart = { ...MINOR_SONG, slug: "shady-grove" };
const flyaway: Chart = { ...ANGELINE, title: "I'll Fly Away", slug: "ill-fly-away" };
const CHARTS = [angeline, shady, flyaway];

const noop = () => {};
const list = (...entries: [string, "A" | "D" | "G"][]): Setlist => ({
  schemaVersion: 1,
  entries: entries.map(([id, key]) => ({ id, key })),
});
const page = (setlist: Setlist, charts: readonly Chart[] = CHARTS) =>
  renderToStaticMarkup(
    <SetlistPage
      setlist={setlist}
      charts={charts}
      onOpen={noop}
      onAdd={noop}
      onRemove={noop}
      onMove={noop}
      onPaste={noop}
    />,
  );
const TWO: [string, "A" | "D"][] = [["chart:shady-grove", "A"], ["chart:angeline-the-baker", "D"]];

describe("SetlistPage", () => {
  it("lists each song in saved order with its key label and a link to its screen", () => {
    const out = page(list(...TWO));
    const hrefs = [...out.matchAll(/href="(#\/setlist\/[^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(["#/setlist/shady-grove", "#/setlist/angeline-the-baker"]);
    // The minor chart's key reads "Am", the major one's "D".
    expect(out).toMatch(/Shady Grove<\/span><span class="setlist-key">Am</);
    expect(out).toMatch(/Angeline the Baker<\/span><span class="setlist-key">D</);
  });

  // One box does both: no separate button, no second screen, and the box says so.
  it("takes the pasted list in the Add a song box, with no paste button or second screen", () => {
    const out = page(list(...TWO));
    expect(out).toContain('placeholder="Type a title, or paste the list"');
    expect(out).not.toContain("setlist-paste");
    expect(out).not.toContain("Paste this week");
    expect(out).not.toContain("<textarea");
    expect(out).not.toContain("<dialog");
  });

  it("skips an entry whose chart is gone, without crashing", () => {
    const out = page(list(["chart:gone", "G"], ["chart:angeline-the-baker", "D"]));
    expect(out).toContain("Angeline the Baker");
    expect(out.match(/class="setlist-row"/g)).toHaveLength(1);
  });

  it("shows an empty state and the search box when the list is empty", () => {
    const out = page(list());
    expect(out).toContain("No songs yet");
    expect(out).toContain('aria-label="Add a song"');
    expect(out).not.toContain('class="setlist-row"');
  });

  // A song called mid-jam: the box is where the eye lands, not below the list.
  it("puts the search box above the songs, with no results until asked", () => {
    const out = page(list(...TWO));
    expect(out.indexOf('type="search"')).toBeLessThan(out.indexOf('class="setlist-rows"'));
    expect(out).not.toContain("setlist-result-open");
    expect(out).toContain(
      '<button type="button" class="setlist-browse" aria-expanded="false">Browse all songs</button>',
    );
  });

  // The jam circle calls songs that are not on the list.
  it("links the songbook from its heading", () => {
    expect(page(list())).toContain('<a class="setlist-songbook" href="#/songbook">Songbook</a>');
  });

  // A stray tap with a guitar in hand must not remove or move a song.
  it("has no Remove or Move until you ask to edit", () => {
    const out = page(list(...TWO));
    expect(out).toContain('<button type="button" class="setlist-edit">Edit</button>');
    expect(out).not.toContain('aria-label="Remove ');
    expect(out).not.toContain('aria-label="Move ');
    expect(page(list())).not.toContain("setlist-edit");
  });

  it("says there are no songs yet when the catalogue is empty", () => {
    expect(page(list(), [])).toContain("No songs are available yet");
  });
});

describe("SetlistRows while editing", () => {
  const rows = [
    { entry: { id: "chart:shady-grove", key: "A" as const }, chart: shady },
    { entry: { id: "chart:angeline-the-baker", key: "D" as const }, chart: angeline },
  ];

  it("puts Remove and Move on every row, with Move up off on the first and Move down off on the last", () => {
    const out = renderToStaticMarkup(<SetlistRows rows={rows} editing onRemove={noop} onMove={noop} />);
    expect(out.match(/aria-label="Remove /g)).toHaveLength(2);
    const up = [...out.matchAll(/<button[^>]*aria-label="Move ([^"]+) up"[^>]*>/g)];
    const down = [...out.matchAll(/<button[^>]*aria-label="Move ([^"]+) down"[^>]*>/g)];
    expect(up).toHaveLength(2);
    expect(down).toHaveLength(2);
    expect(up[0][0]).toContain("disabled");
    expect(up[1][0]).not.toContain("disabled");
    expect(down[0][0]).not.toContain("disabled");
    expect(down[1][0]).toContain("disabled");
  });
});

describe("AddBox", () => {
  const box = (pasted: string | null, setlist: Setlist = list()) =>
    renderToStaticMarkup(
      <AddBox
        query=""
        pasted={pasted}
        charts={CHARTS}
        setlist={setlist}
        onQuery={noop}
        onPasted={noop}
        onClear={noop}
        onUse={noop}
      />,
    );
  const buttons = (html: string) => [...html.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map((m) => m[1]);
  // A post shaped like the leader's: a short message, a blank line, then "Title — Key".
  const POST = "Here is the list for tonight. Tell me which ones you want to sing.\n\nShady Grove — A\nAngeline the Baker — D\n";

  it("is just the box until something is pasted", () => {
    const out = box(null);
    expect(out).toContain('type="search"');
    expect(out).toContain('aria-label="Add a song"');
    expect(buttons(out)).toEqual([]);
  });

  it("shows what a pasted post holds, in its order and keys, with both ways to use it and a way to clear it", () => {
    const out = box(POST);
    expect(out).toContain("2 songs found, all in the app.");
    expect(out).toMatch(/Shady Grove<\/span><span class="setlist-key">Am</);
    expect(out.indexOf("Shady Grove")).toBeLessThan(out.indexOf("Angeline the Baker"));
    expect(buttons(out)).toEqual(["Make this my list", "Add to my list", "Clear"]);
  });

  it("hides the leader's message and shows only the songs", () => {
    const out = box(POST);
    expect(out).not.toContain("Tell me which ones");
    expect(out).not.toContain("Here is the list");
  });

  it("says plainly when a pasted list holds no song, and still offers a way to clear it", () => {
    const out = box("See you Tuesday\nBring a capo");
    expect(out).toContain("No songs found in that text.");
    expect(buttons(out)).toEqual(["Clear"]);
  });

  it("warns what making it your list will replace", () => {
    expect(box(POST, list(...TWO))).toContain("replaces the 2 songs you have now");
  });
});

describe("AddResults", () => {
  const html = (query: string, inList: string[] = [], charts: readonly Chart[] = CHARTS) =>
    renderToStaticMarkup(
      <AddResults query={query} charts={charts} inList={new Set(inList)} onOpen={noop} onAdd={noop} />,
    );

  it("offers each match to open, and to add without opening", () => {
    const out = html("ill fly");
    expect(out).toContain(`class="setlist-result-open">${escapeHtml("I'll Fly Away")}</button>`);
    expect(out).toContain(`aria-label="Add ${escapeHtml("I'll Fly Away")} to the setlist">+</button>`);
    expect(out).not.toContain("Angeline");
  });

  // Mid-jam the called song may already be there: "no match" would be wrong.
  it("still finds a song already in the list, to open it", () => {
    const out = html("angeline", ["chart:angeline-the-baker"]);
    expect(out).toContain('class="setlist-result-open">Angeline the Baker</button>');
    expect(out).toContain('<span class="setlist-inlist">In list</span>');
    expect(out).not.toContain(">+</button>");
  });

  it("says there are no songs yet when the catalogue is empty", () => {
    expect(html("", [], [])).toContain("No songs are available yet");
  });

  it("says so when nothing matches", () => {
    expect(html("zzz")).toContain("No songs match");
  });
});
