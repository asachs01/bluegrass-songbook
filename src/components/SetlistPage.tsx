/**
 * The setlist list screen. Used with a guitar in hand: the week's list is
 * already there, set by the maintainer, so a player has nothing to build. The
 * search box is on top for a song the circle calls that is not on it, and each
 * row is one big link. Plain anchors to hash routes, so the browser's back
 * button works.
 */
import { useState } from "react";
import { chartId, findCharts } from "../lib/charts";
import { chartKeyLabel } from "../lib/charts/inKey";
import type { Chart } from "../lib/charts/types";
import { jamLabel } from "../lib/jamList";
import { formatRoute } from "../lib/route";
import type { Setlist, SetlistEntry } from "../lib/setlist";

/**
 * The songs matching `query`, each a button that opens it. A song already in
 * the list is still found: mid-jam the song called may well be there. Opening a
 * song never adds it to the list.
 */
export function FindResults({
  query, charts, inList, onOpen,
}: {
  query: string;
  charts: readonly Chart[];
  inList: ReadonlySet<string>;
  onOpen(id: string): void;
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
            {inList.has(id) && <span className="setlist-inlist">In list</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function SetlistRows({ rows }: { rows: readonly { entry: SetlistEntry; chart: Chart }[] }) {
  return (
    <ol className="setlist-rows">
      {rows.map(({ entry, chart }) => (
        <li className="setlist-row" key={entry.id}>
          <a className="setlist-open" href={formatRoute({ kind: "setlist", slug: chart.slug })}>
            <span className="setlist-title">{chart.title}</span>
            <span className="setlist-key">{chartKeyLabel(chart, entry.key)}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

export function SetlistPage({
  setlist, charts, onOpen,
}: {
  setlist: Setlist;
  charts: readonly Chart[];
  onOpen(id: string): void;
}) {
  const [query, setQuery] = useState("");
  const [browsing, setBrowsing] = useState(false);
  const byId = new Map(charts.map((c) => [chartId(c.slug), c]));
  // An entry whose chart has left the manifest is skipped, not an error: the
  // shipped list can outlive a content change.
  const rows = setlist.entries.flatMap((entry) => {
    const chart = byId.get(entry.id);
    return chart ? [{ entry, chart }] : [];
  });
  const searching = query.trim() !== "" || charts.length === 0;
  const results = (
    <FindResults
      query={query}
      charts={charts}
      inList={new Set(setlist.entries.map((e) => e.id))}
      onOpen={onOpen}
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
      </div>
      {setlist.jam !== null && <p className="setlist-jam">{jamLabel(setlist.jam)}</p>}

      <div className="setlist-find">
        <input
          type="search"
          aria-label="Find a song"
          placeholder="Type a title"
          autoComplete="off"
          autoCapitalize="none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {searching && results}
      </div>

      {rows.length === 0 ? (
        <p className="setlist-note">No list yet. Search or browse for a song.</p>
      ) : (
        <SetlistRows rows={rows} />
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
