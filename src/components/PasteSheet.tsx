/**
 * "Paste this week's list": a box for the jam leader's post, what was found in
 * it, and the two ways to use it. Nothing leaves the phone.
 */
import { useState } from "react";
import { chartId } from "../lib/charts";
import { chartKeyLabel } from "../lib/charts/inKey";
import { readPastedList } from "../lib/charts/pastedList";
import type { Chart } from "../lib/charts/types";
import { pastedKey, type PastedSong, type Setlist } from "../lib/setlist";
import { Sheet } from "./Sheet";

export type PasteHow = "replace" | "add";

export function PastePreview({
  text, charts, setlist, onUse,
}: {
  text: string;
  charts: readonly Chart[];
  setlist: Setlist;
  onUse(songs: PastedSong[], how: PasteHow): void;
}) {
  if (text.trim() === "") {
    return <p className="paste-note">Copy the leader&rsquo;s post in Discord, then long-press the box and paste.</p>;
  }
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

export function PasteSheet({
  charts, setlist, onUse, onClose,
}: {
  charts: readonly Chart[];
  setlist: Setlist;
  onUse(songs: PastedSong[], how: PasteHow): void;
  onClose(): void;
}) {
  const [text, setText] = useState("");
  return (
    <Sheet title="This week’s list" close="Back to the setlist" onClose={onClose}>
      <textarea
        className="paste-box"
        aria-label="Paste the post here"
        placeholder="Paste the post here"
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <PastePreview text={text} charts={charts} setlist={setlist} onUse={onUse} />
    </Sheet>
  );
}
