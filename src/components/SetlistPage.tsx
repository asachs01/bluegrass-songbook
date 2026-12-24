/**
 * The setlist list screen. Used with a guitar in hand: the week's list is
 * already there, set by the maintainer, so a player has nothing to build and
 * nothing to type: each row is one big link, and the Songbook is a tap away for
 * a song the circle calls that is not on it. Plain anchors to hash routes, so
 * the browser's back button works.
 */
import { chartId } from "../lib/charts";
import { chartKeyLabel } from "../lib/charts/inKey";
import type { Chart } from "../lib/charts/types";
import { jamLabel } from "../lib/jamList";
import { formatRoute } from "../lib/route";
import type { Setlist, SetlistEntry } from "../lib/setlist";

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

export function SetlistPage({ setlist, charts }: { setlist: Setlist; charts: readonly Chart[] }) {
  const byId = new Map(charts.map((c) => [chartId(c.slug), c]));
  // An entry whose chart has left the manifest is skipped, not an error: the
  // shipped list can outlive a content change.
  const rows = setlist.entries.flatMap((entry) => {
    const chart = byId.get(entry.id);
    return chart ? [{ entry, chart }] : [];
  });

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

      {rows.length > 0 ? (
        <SetlistRows rows={rows} />
      ) : charts.length === 0 ? (
        <p className="setlist-note">No songs are available yet.</p>
      ) : (
        <p className="setlist-note">No list yet. Open the Songbook to find a song.</p>
      )}
    </section>
  );
}
