/**
 * Wires one song's screen to the week's list. A song in the list starts in the
 * list's key for it: the leader's, or this phone's own change to it, which is
 * kept for that list (`keyPicks.ts`, in `songbook.keyPicks.v1`), so a key picked
 * ahead of the jam survives. The list itself is never written to. A song opened
 * from a link but not in the list keeps its key in local state, gone when the
 * screen closes, and shows no Prev/Next. The decisions live in tested pure
 * functions (`songNeighbours`, `resolveWay`); this file only joins them. Keyed
 * on the slug by its caller, so a new song starts from its own key.
 */
import { useState } from "react";
import { chartId, songNeighbours } from "../lib/charts";
import { resolveWay, type CapoPrefs } from "../lib/charts/capoWays";
import type { Chart } from "../lib/charts/types";
import type { Key } from "../lib/pitch";
import type { Setlist } from "../lib/setlist";
import { SetlistSong } from "./SetlistSong";

export function SetlistSongRoute({
  chart, setlist, onSetKey, prefs, onPrefs,
}: {
  chart: Chart;
  setlist: Setlist;
  onSetKey(id: string, key: Key): void;
  /** The capo pick kept on this phone, and how to change it. */
  prefs: CapoPrefs;
  onPrefs(prefs: CapoPrefs): void;
}) {
  const id = chartId(chart.slug);
  const entry = setlist.entries.find((e) => e.id === id);
  const [localKey, setLocalKey] = useState<Key>(chart.defaultKey);
  const keyChoice = entry?.key ?? localKey;

  return (
    <SetlistSong
      chart={chart}
      keyChoice={keyChoice}
      way={resolveWay(keyChoice, chart.mode, prefs)}
      prefs={prefs}
      onPrefs={onPrefs}
      {...songNeighbours(setlist.entries, chart.slug)}
      onKey={(key) => (entry ? onSetKey(id, key) : setLocalKey(key))}
    />
  );
}
