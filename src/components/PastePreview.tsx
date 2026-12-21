/**
 * What was found in the jam leader's pasted post, and the two ways to use it.
 * Shown under the Add a song box once a list is pasted. The post's message is
 * not shown, only the songs read from it. Nothing leaves the phone.
 */
import { chartId } from "../lib/charts";
import { chartKeyLabel } from "../lib/charts/inKey";
import { readPastedList } from "../lib/charts/pastedList";
import type { Chart } from "../lib/charts/types";
import { pastedKey, type PastedSong, type Setlist } from "../lib/setlist";

export type PasteHow = "replace" | "add";

export function PastePreview({
  text, charts, setlist, onUse,
}: {
  text: string;
  charts: readonly Chart[];
  setlist: Setlist;
  onUse(songs: PastedSong[], how: PasteHow): void;
}) {
  const { songs, missing } = readPastedList(text, charts);
  const rows = songs.map(({ chart, key }) => ({
    chart,
    song: { id: chartId(chart.slug), key, defaultKey: chart.defaultKey },
  }));
  const picked = rows.map((r) => r.song);
  const count = (n: number) => (n === 1 ? "1 song" : `${n} songs`);
  const had = setlist.entries.length;

  return (
    <>
      <p className="paste-found" role="status">
        {rows.length === 0
          ? "No songs found in that text."
          : `${count(rows.length)} found${missing.length === 0 ? ", all in the app" : ""}.`}
      </p>
      {missing.length > 0 && <p className="paste-note">{`Not in the app yet: ${missing.join("; ")}.`}</p>}
      {rows.length > 0 && (
        <>
          <ol className="paste-songs">
            {rows.map(({ chart, song }) => (
              <li key={song.id}>
                <span>{chart.title}</span>
                <span className="setlist-key">{chartKeyLabel(chart, pastedKey(setlist, song))}</span>
              </li>
            ))}
          </ol>
          {had > 0 && <p className="paste-note">{`“Make this my list” replaces the ${count(had)} you have now.`}</p>}
          <button type="button" className="paste-use" onClick={() => onUse(picked, "replace")}>
            Make this my list
          </button>
          <button type="button" className="paste-add" onClick={() => onUse(picked, "add")}>
            Add to my list
          </button>
        </>
      )}
    </>
  );
}
