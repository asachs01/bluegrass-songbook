import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SetlistSongRoute } from "./SetlistSongRoute";
import { chartBySlug, chartId } from "../lib/charts";
import { NO_PREFS, withNoCapo, withPick, type CapoPrefs } from "../lib/charts/capoWays";
import type { Key } from "../lib/pitch";
import type { Setlist } from "../lib/setlist";

/** A real chart: this file is the joining of the setlist, the prefs and the screen. */
const song = chartBySlug("old-home-place")!;
const html = (entries: [string, Key][], prefs: CapoPrefs = NO_PREFS) => {
  const setlist: Setlist = {
    schemaVersion: 1,
    entries: entries.map(([slug, key]) => ({ id: chartId(slug), key })),
  };
  return renderToStaticMarkup(
    <SetlistSongRoute chart={song} setlist={setlist} onSetKey={() => {}} prefs={prefs} onPrefs={() => {}} />,
  );
};

describe("SetlistSongRoute", () => {
  it("shows the key saved in the list, with its capo, and the neighbours", () => {
    const out = html([["old-home-place", "B"], ["john-hardy", "A"]]);
    expect(out).toContain("<strong>4 · G shapes</strong>");
    expect(out).toContain('href="#/setlist/john-hardy"');
    expect(out).toContain("1 of 2");
  });

  // A pick belongs to a key, so it follows the song to any song in that key.
  it("shows the way picked for the key, and only for that key", () => {
    const prefs = withPick(NO_PREFS, "B", "major", { shape: "A", capo: 2 });
    const inB = html([["old-home-place", "B"]], prefs);
    expect(inB).toContain("<strong>2 · A shapes</strong>");
    expect(inB).not.toContain("4 · G shapes");
    expect(html([["old-home-place", "A"]], prefs)).toContain("<strong>2 · G shapes</strong>");
  });

  it("shows today's answer when the saved pick is no longer one of the key's ways", () => {
    const stale: CapoPrefs = { noCapo: false, picks: { "B:major": { shape: "E", capo: 6 } } };
    expect(html([["old-home-place", "B"]], stale)).toContain("<strong>4 · G shapes</strong>");
  });

  it("shows the key's own chords while the switch is on", () => {
    const out = html([["old-home-place", "B"]], withNoCapo(NO_PREFS, true));
    expect(out).toContain("<span>No capo</span><strong>B shapes</strong>");
  });

  it("opens a song that is not in the list in its own key, with no Prev or Next", () => {
    const out = html([]);
    expect(out).toContain(`<span>Jam key</span><strong>${song.defaultKey}</strong>`);
    expect(out).not.toContain("setlist-pager-link");
  });
});
