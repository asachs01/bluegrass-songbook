/**
 * The setlist list screen. Used with a guitar in hand: the search box is on top,
 * a match opens the song, and each row is one big link. Remove and reorder sit
 * behind Edit, so a stray tap cannot lose a song. Plain anchors to hash routes,
 * so the browser's back button works.
 */
import { useState } from "react";
import { chartId, findCharts } from "../lib/charts";
import { chartKeyLabel } from "../lib/charts/inKey";
import type { Chart } from "../lib/charts/types";
import { formatRoute } from "../lib/route";
import type { PastedSong, Setlist, SetlistEntry } from "../lib/setlist";
import { PasteSheet, type PasteHow } from "./PasteSheet";

/**
 * The songs matching `query`, each a button that opens it, and a + that adds it
 * without opening. A song already in the list is still found: mid-jam the song
 * called may well be there.
 */
export function AddResults({
  query, charts, inList, onOpen, onAdd,
}: {
  query: string;
  charts: readonly Chart[];
  inList: ReadonlySet<string>;
  onOpen(id: string): void;
  onAdd(id: string): void;
}) {
  if (charts.length === 0) {
    return <p className="setlist-note">No songs are available yet.</p>;
  }
  const matches = findCharts(query, charts);
  if (matches.length === 0) {
    return <p className="setlist-note">No songs match.</p>;
  }
  return (
    <ul className="setlist-results">
      {matches.map((c) => {
        const id = chartId(c.slug);
        return (
          <li key={c.slug}>
            <button type="button" className="setlist-result-open" onClick={() => onOpen(id)}>
              {c.title}
            </button>
            {inList.has(id) ? (
              <span className="setlist-inlist">In list</span>
            ) : (
              <button
                type="button"
                className="setlist-result-add"
                aria-label={`Add ${c.title} to the setlist`}
                onClick={() => onAdd(id)}
              >
                +
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function SetlistRows({
  rows, editing, onRemove, onMove,
}: {
  rows: readonly { entry: SetlistEntry; chart: Chart }[];
  editing: boolean;
  onRemove(id: string): void;
  onMove(id: string, delta: -1 | 1): void;
}) {
  return (
    <ol className="setlist-rows">
      {rows.map(({ entry, chart }, i) => (
        <li className="setlist-row" key={entry.id}>
          <a className="setlist-open" href={formatRoute({ kind: "setlist", slug: chart.slug })}>
            <span className="setlist-title">{chart.title}</span>
            <span className="setlist-key">{chartKeyLabel(chart, entry.key)}</span>
          </a>
          {editing && (
            <>
              <button
                type="button"
                aria-label={`Move ${chart.title} up`}
                disabled={i === 0}
                onClick={() => onMove(entry.id, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Move ${chart.title} down`}
                disabled={i === rows.length - 1}
                onClick={() => onMove(entry.id, 1)}
              >
                ↓
              </button>
              <button type="button" aria-label={`Remove ${chart.title}`} onClick={() => onRemove(entry.id)}>
                Remove
              </button>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}

export function SetlistPage({
  setlist, charts, onOpen, onAdd, onRemove, onMove, onPaste,
}: {
  setlist: Setlist;
  charts: readonly Chart[];
  onOpen(id: string): void;
  onAdd(id: string): void;
  onRemove(id: string): void;
  onMove(id: string, delta: -1 | 1): void;
  onPaste(songs: PastedSong[], how: PasteHow): void;
}) {
  const [query, setQuery] = useState("");
  const [browsing, setBrowsing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [pasting, setPasting] = useState(false);
  const byId = new Map(charts.map((c) => [chartId(c.slug), c]));
  // An entry whose chart has left the manifest is skipped, not an error: the
  // saved list outlives content changes.
  const rows = setlist.entries.flatMap((entry) => {
    const chart = byId.get(entry.id);
    return chart ? [{ entry, chart }] : [];
  });
  const searching = query.trim() !== "" || charts.length === 0;
  const results = (
    <AddResults
      query={query}
      charts={charts}
      inList={new Set(setlist.entries.map((e) => e.id))}
      onOpen={onOpen}
      onAdd={(id) => {
        onAdd(id);
        setQuery("");
      }}
    />
  );

  return (
    <section className="setlist">
      <div className="setlist-head">
        <h1>Setlist</h1>
        {charts.length > 0 && (
          <a className="setlist-songbook" href={formatRoute({ kind: "songbook" })}>
            Songbook
          </a>
        )}
        {rows.length > 0 && (
          <button type="button" className="setlist-edit" onClick={() => setEditing(!editing)}>
            {editing ? "Done" : "Edit"}
          </button>
        )}
      </div>

      <div className="setlist-add">
        <input
          type="search"
          aria-label="Add a song"
          placeholder="Add a song: type a title"
          autoComplete="off"
          autoCapitalize="none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {searching && results}
      </div>

      {rows.length === 0 ? (
        <p className="setlist-note">No songs yet. Add the songs you expect to play.</p>
      ) : (
        <SetlistRows rows={rows} editing={editing} onRemove={onRemove} onMove={onMove} />
      )}

      <button type="button" className="setlist-paste" onClick={() => setPasting(true)}>
        Paste this week’s list
      </button>
      {pasting && (
        <PasteSheet
          charts={charts}
          setlist={setlist}
          onUse={(songs, how) => {
            onPaste(songs, how);
            setPasting(false);
          }}
          onClose={() => setPasting(false)}
        />
      )}

      <button
        type="button"
        className="setlist-browse"
        aria-expanded={browsing}
        onClick={() => setBrowsing(!browsing)}
      >
        Browse all songs
      </button>
      {browsing && !searching && results}
    </section>
  );
}
