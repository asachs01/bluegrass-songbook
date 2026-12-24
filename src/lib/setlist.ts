/**
 * The setlist as the screens use it: the shipped list (`content/setlist.json`)
 * with the keys this player has changed laid over it. Derived, never saved, and
 * read-only: the maintainer sets the list each week, and a player's own key
 * changes are kept apart, in `keyPicks.ts`.
 */
import { chartId } from "./charts";
import type { JamList } from "./jamList";
import type { KeyPicks } from "./keyPicks";
import type { Key } from "./pitch";

export type SetlistEntry = { id: string; key: Key };
export type Setlist = { jam: string | null; entries: SetlistEntry[] };

/** In the list's order, each song in the player's pick for it or else the leader's key. */
export function setlistFrom(list: JamList, picks: KeyPicks): Setlist {
  return {
    jam: list.jam,
    entries: list.songs.map((song) => {
      const id = chartId(song.slug);
      return { id, key: picks[id] ?? song.key };
    }),
  };
}
