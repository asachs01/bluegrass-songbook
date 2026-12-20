import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SongbookSongRoute } from "./SongbookSongRoute";
import { capoLabel } from "../lib/charts/capo";
import { NO_PREFS, waysFor, withPick } from "../lib/charts/capoWays";
import { chartBySlug } from "../lib/charts";

/** A real chart: this file is the joining of the prefs and the screen. */
const song = chartBySlug("old-home-place")!;
const html = (prefs = NO_PREFS) =>
  renderToStaticMarkup(<SongbookSongRoute chart={song} prefs={prefs} onPrefs={() => {}} />);

describe("SongbookSongRoute", () => {
  // It takes no setlist, so a saved key cannot reach it.
  it("opens a song in the book's own key, leading back to the songbook", () => {
    const out = html();
    expect(out).toContain(`<span>Jam key</span><strong>${song.defaultKey}</strong>`);
    expect(out).toContain("‹ Songbook");
    expect(out).not.toMatch(/Prev|Next/);
  });

  // The pick is per key, so the Songbook honours it too.
  it("uses the way picked for the song's key", () => {
    const ways = waysFor(song.defaultKey, song.mode);
    const other = ways[ways.length - 1]; // the usual is first, so this is a different way
    const card = capoLabel(other, song.mode);
    expect(html(withPick(NO_PREFS, song.defaultKey, song.mode, other))).toContain(
      `<span>${card.label}</span><strong>${card.value}</strong>`,
    );
  });
});
