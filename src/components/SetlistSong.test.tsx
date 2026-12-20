import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SetlistSong } from "./SetlistSong";
import type { ShapeOption } from "../lib/charts/capo";
import { NO_PREFS, resolveWay } from "../lib/charts/capoWays";
import { ANGELINE, MINOR_SONG } from "../lib/charts/fixtures";
import { chartInKey } from "../lib/charts/inKey";
import type { Chart } from "../lib/charts/types";

const angeline: Chart = { ...ANGELINE, slug: "angeline-the-baker" };
const shady: Chart = { ...MINOR_SONG, slug: "shady-grove" };

/** The route's job, done here: the way in force is resolved once and handed down. */
type Props = Partial<Parameters<typeof SetlistSong>[0]> & { way?: ShapeOption };
const html = ({ way, ...props }: Props = {}) => {
  const chart = props.chart ?? angeline;
  const keyChoice = props.keyChoice ?? "D";
  return renderToStaticMarkup(
    <SetlistSong
      chart={chart}
      keyChoice={keyChoice}
      way={way ?? resolveWay(keyChoice, chart.mode, NO_PREFS)}
      prefs={NO_PREFS}
      onPrefs={() => {}}
      onKey={() => {}}
      {...props}
    />,
  );
};
const all = (out: string, cls: string) =>
  [...out.matchAll(new RegExp(`<span class="${cls}">([^<]*)</span>`, "g"))].map((m) => m[1]);
const tones = (out: string) => [...out.matchAll(/chart-chord chart-deg-(\w+)/g)].map((m) => m[1]);

describe("SetlistSong", () => {
  it("has its title and position in the top bar, with the way back to the list", () => {
    const out = html({ position: { index: 2, total: 7 } });
    expect(out).toContain(
      '<div class="setlist-bar"><a class="setlist-back" href="#/setlist">‹ List</a>' +
        '<h1>Angeline the Baker</h1><span class="setlist-position">3 of 7</span></div>',
    );
    expect(html()).not.toContain(" of ");
  });

  // The next pick is random from the songbook, so Prev and Next would mislead.
  it("opened from the songbook, leads back there and has no Prev or Next", () => {
    const out = html({ from: "songbook" });
    expect(out).toContain('<a class="setlist-back" href="#/songbook">‹ Songbook</a>');
    expect(out).toContain('<nav class="setlist-pager" aria-label="Songbook">');
    expect(out).toContain(
      '<a class="setlist-pager-link" href="#/songbook">Songbook</a>',
    );
    expect(out).not.toMatch(/Prev|Next/);
  });

  it("states the jam key and, beside it, where the capo goes, both as buttons", () => {
    const out = html({ keyChoice: "A" });
    expect(out).toContain('<button type="button" class="setlist-jamkey"><span>Jam key</span><strong>A</strong></button>');
    // A button: tapping it opens the capo pop-up.
    expect(out).toContain(
      '<button type="button" class="setlist-capo"><span>Capo on fret</span><strong>2 · G shapes</strong></button>',
    );
  });

  // The route resolves the way once; the card and the chords both read it.
  it("shows the way it is handed, in the card and in the chords", () => {
    const out = html({ keyChoice: "A", way: { shape: "E", capo: 5 } });
    expect(out).toContain("<span>Capo on fret</span><strong>5 · E shapes</strong>");
    const letters = chartInKey(angeline, "E").flatMap((s) => s.bars.flat());
    expect(all(out, "chart-letter")).toEqual(letters);
    expect(html({ keyChoice: "C#", way: { shape: "C#", capo: 0 } })).toContain(
      "<span>No capo</span><strong>C# shapes</strong>",
    );
  });

  it("says so when there is no capo", () => {
    expect(html({ keyChoice: "D" })).toContain("<span>No capo</span><strong>D shapes</strong>");
  });

  it("calls a minor song's key and shapes minor", () => {
    const out = html({ chart: shady, keyChoice: "A" });
    expect(out).toContain("<strong>Am</strong>");
    expect(out).toContain("<strong>Am shapes</strong>");
  });

  // The hand reads the chart: in A, with the capo at 2, it fingers G shapes.
  it("shows the chords to finger, each with its number", () => {
    const out = html({ keyChoice: "A" });
    expect(out).toContain(">A Part<");
    expect(out).toContain(">B Part<");
    expect(out.match(/class="chart-bar[ "]/g)).toHaveLength(16);
    expect(all(out, "chart-letter").slice(0, 4)).toEqual(["G", "G", "G", "C"]);
    expect(all(out, "chart-numeral").slice(0, 4)).toEqual(["I", "I", "I", "IV"]);
  });

  it("shows a split bar as two boxes in one cell, each coloured by its own number", () => {
    expect(html({ keyChoice: "D" })).toContain(
      '<li class="chart-bar chart-split">' +
        '<span class="chart-chord chart-deg-1"><span class="chart-letter">D</span><span class="chart-numeral">I</span></span>' +
        '<span class="chart-chord chart-deg-4"><span class="chart-letter">G</span><span class="chart-numeral">IV</span></span>' +
        "</li>",
    );
  });

  // The Songbook shows no shapes, no neck and no break: a chord is only read.
  it("has no chord pop-up, no neck and no break", () => {
    const out = html();
    expect(out).not.toMatch(/<button[^>]*chart-chord/);
    expect(out.match(/<span class="chart-chord /g)).toHaveLength(all(out, "chart-letter").length);
    expect(out).not.toContain("Up the neck");
    expect(out).not.toContain("setlist-neck-open");
    expect(out).not.toContain("Break");
    expect(out).not.toContain("<dialog");
  });

  it("colours by the degree, major or minor", () => {
    expect(tones(html({ chart: shady, keyChoice: "A" }))).toEqual(["1", "other", "1", "1"]);
  });

  it("spells a flat degree flat", () => {
    const chart: Chart = { ...angeline, sections: [{ label: "S", bars: [["bVII"]] }] };
    expect(all(html({ chart, keyChoice: "C" }), "chart-letter")).toEqual(["Bb"]);
  });

  it("tells the stylesheet how many rows it has to fit", () => {
    const out = html();
    expect(out).toContain('<div class="chart" style="--rows:4;--parts:2">');
    expect(out.match(/class="chart-section" style="--section-rows:2"/g)).toHaveLength(2);
  });

  it("keeps a gap between Prev and Next, where a neck button used to stand", () => {
    const out = html({ prevSlug: "a", nextSlug: "b" });
    expect(out).toMatch(
      /‹ Prev<\/a><span class="setlist-pager-gap" aria-hidden="true"><\/span><a[^>]*>Next ›/,
    );
  });

  it("links Prev and Next when given a slug, and disables them when not", () => {
    const linked = html({ prevSlug: "a", nextSlug: "b" });
    expect(linked).toContain('href="#/setlist/a"');
    expect(linked).toContain('href="#/setlist/b"');
    const ends = html({});
    expect(ends).toMatch(/<button[^>]*disabled[^>]*>‹ Prev</);
    expect(ends).toMatch(/<button[^>]*disabled[^>]*>Next ›</);
    expect(ends).not.toContain('href="#/setlist/a"');
  });

  // The bar is pinned to the bottom of the screen: nothing may follow it.
  it("ends with the bottom bar, no pop-up open", () => {
    expect(html()).toMatch(/<\/nav><\/article>$/);
  });
});
