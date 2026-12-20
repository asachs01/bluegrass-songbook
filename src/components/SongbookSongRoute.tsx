/**
 * One song opened from the Songbook. It is given no setlist, so it can neither
 * add the song nor pick up a saved key: it opens in the book's key, and a key
 * picked here lasts while the song is on screen. The capo pick is different: it
 * belongs to a key, not a song, so it applies here as everywhere. Keyed on the
 * slug by its caller, so a new song starts from its own key.
 */
import { useState } from "react";
import { resolveWay, type CapoPrefs } from "../lib/charts/capoWays";
import type { Chart } from "../lib/charts/types";
import type { Key } from "../lib/pitch";
import { SetlistSong } from "./SetlistSong";

export function SongbookSongRoute({
  chart, prefs, onPrefs,
}: {
  chart: Chart;
  /** The capo pick kept on this phone, and how to change it. */
  prefs: CapoPrefs;
  onPrefs(prefs: CapoPrefs): void;
}) {
  const [keyChoice, setKeyChoice] = useState<Key>(chart.defaultKey);

  return (
    <SetlistSong
      from="songbook"
      chart={chart}
      keyChoice={keyChoice}
      way={resolveWay(keyChoice, chart.mode, prefs)}
      prefs={prefs}
      onPrefs={onPrefs}
      onKey={setKeyChoice}
    />
  );
}
