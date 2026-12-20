import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PastePreview, PasteSheet } from "./PasteSheet";
import { ANGELINE, MINOR_SONG } from "../lib/charts/fixtures";
import type { Chart } from "../lib/charts/types";
import type { Setlist } from "../lib/setlist";

const angeline: Chart = { ...ANGELINE, slug: "angeline-the-baker" };
const shady: Chart = { ...MINOR_SONG, slug: "shady-grove" };
const CHARTS = [angeline, shady];

const EMPTY: Setlist = { schemaVersion: 1, entries: [] };
const MINE: Setlist = { schemaVersion: 1, entries: [{ id: "chart:angeline-the-baker", key: "A" }] };
const preview = (text: string, setlist: Setlist = EMPTY) =>
  renderToStaticMarkup(<PastePreview text={text} charts={CHARTS} setlist={setlist} onUse={() => {}} />);
const rows = (html: string) =>
  [...html.matchAll(/<li><span>([^<]+)<\/span><span class="setlist-key">([^<]+)<\/span><\/li>/g)].map(
    (m) => `${m[1]} ${m[2]}`,
  );
const buttons = (html: string) => [...html.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map((m) => m[1]);

describe("PasteSheet", () => {
  it("is a titled sheet with the box to paste into and one way back", () => {
    const out = renderToStaticMarkup(
      <PasteSheet charts={CHARTS} setlist={EMPTY} onUse={() => {}} onClose={() => {}} />,
    );
    expect(out).toContain("<h2>This week’s list</h2>");
    expect(out).toContain('aria-label="Paste the post here"');
    expect(out).toContain('<button type="button" class="sheet-close">Back to the setlist</button>');
  });
});

describe("PastePreview", () => {
  it("says how to paste, and offers nothing, while the box is empty", () => {
    const out = preview("  \n ");
    expect(out).toContain("long-press the box and paste");
    expect(buttons(out)).toEqual([]);
  });

  it("lists what it found, in the post's order and keys, and both ways to use it", () => {
    const out = preview("Shady Grove — A\nAngeline the Baker — D");
    expect(rows(out)).toEqual(["Shady Grove Am", "Angeline the Baker D"]);
    expect(out).toContain("2 songs found, all in the app.");
    expect(buttons(out)).toEqual(["Make this my list", "Add to my list"]);
  });

  it("shows your own key for a song the post gave none", () => {
    expect(rows(preview("Angeline the Baker", MINE))).toEqual(["Angeline the Baker A"]);
  });

  it("names what the app does not have", () => {
    const out = preview("Salt Creek — A\nCripple Creek — A\nShady Grove — A");
    expect(out).toContain("1 song found.");
    expect(out).not.toContain("all in the app");
    expect(out).toContain("Not in the app yet: Salt Creek; Cripple Creek.");
  });

  it("offers nothing when no line is a song it knows", () => {
    const out = preview("See you Tuesday");
    expect(out).toContain("No songs found in that text.");
    expect(buttons(out)).toEqual([]);
  });

  // No undo, so the cost is said before the tap.
  it("warns what replacing will remove, only when there is something to lose", () => {
    expect(preview("Shady Grove — A", MINE)).toContain("replaces the 1 song you have now");
    expect(preview("Shady Grove — A")).not.toContain("replaces");
  });
});
