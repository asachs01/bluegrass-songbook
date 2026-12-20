import { useEffect, useRef } from "react";
import { formatRoute, type Route } from "./lib/route";
import { shouldResetScroll } from "./lib/scrollReset";
import { AppShell } from "./components/AppShell";
import { SetlistPage } from "./components/SetlistPage";
import { SetlistSongRoute } from "./components/SetlistSongRoute";
import { SongbookPage } from "./components/SongbookPage";
import { SongbookSongRoute } from "./components/SongbookSongRoute";
import { useCapoPrefs } from "./hooks/useCapoPrefs";
import { useHashRoute } from "./hooks/useHashRoute";
import { useSetlist } from "./hooks/useSetlist";
import { useWakeLock } from "./hooks/useWakeLock";
import { CHARTS, chartById, chartBySlug } from "./lib/charts";
import { addSong, mergeSongs, moveSong, removeSong, replaceSongs, setSongKey } from "./lib/setlist";

/**
 * Two places, each a list and a song: the Songbook and the setlist. A slug that
 * names no chart is a stale bookmark and falls through to its list; an address
 * that is neither opens the Songbook (`parseRoute`).
 */
function App() {
  const route = useHashRoute();
  // A hash change keeps the old page's scroll offset; a new page starts at the top.
  const prevRoute = useRef<Route | undefined>(undefined);
  useEffect(() => {
    if (shouldResetScroll(prevRoute.current, route)) window.scrollTo(0, 0);
    prevRoute.current = route;
  }, [route]);
  const { setlist, update: updateSetlist } = useSetlist();
  // The capo pick is per key, not per song: both song screens share it.
  const [capoPrefs, setCapoPrefs] = useCapoPrefs();

  const setlistChart =
    route.kind === "setlist" && route.slug !== undefined ? chartBySlug(route.slug) : undefined;
  const songbookChart =
    route.kind === "songbook" && route.slug !== undefined ? chartBySlug(route.slug) : undefined;
  // Here and not in the song screen, which remounts on every Prev/Next.
  useWakeLock(setlistChart !== undefined || songbookChart !== undefined);
  // What is shown, not what was typed: an address naming no song shows its list,
  // and the header (hidden on a phone for a song) must say so.
  const shown: Route = setlistChart
    ? { kind: "setlist", slug: setlistChart.slug }
    : songbookChart
      ? { kind: "songbook", slug: songbookChart.slug }
      : { kind: route.kind };

  return (
    <AppShell route={shown}>
      {setlistChart ? (
        // Keyed on the slug so each song remounts with its own key state.
        <SetlistSongRoute
          key={setlistChart.slug}
          chart={setlistChart}
          setlist={setlist}
          onSetKey={(id, key) => updateSetlist((s) => setSongKey(s, id, key))}
          prefs={capoPrefs}
          onPrefs={setCapoPrefs}
        />
      ) : songbookChart ? (
        // No setlist here, so opening a song cannot add it.
        <SongbookSongRoute
          key={songbookChart.slug}
          chart={songbookChart}
          prefs={capoPrefs}
          onPrefs={setCapoPrefs}
        />
      ) : route.kind === "setlist" ? (
        <SetlistPage
          setlist={setlist}
          charts={CHARTS}
          // A song called mid-jam: one tap puts it in the list and on screen.
          onOpen={(id) => {
            const chart = chartById(id);
            if (!chart) return;
            updateSetlist((s) => addSong(s, id, chart.defaultKey));
            location.hash = formatRoute({ kind: "setlist", slug: chart.slug });
          }}
          onAdd={(id) => {
            const chart = chartById(id);
            if (chart) updateSetlist((s) => addSong(s, id, chart.defaultKey));
          }}
          onRemove={(id) => updateSetlist((s) => removeSong(s, id))}
          onMove={(id, delta) => updateSetlist((s) => moveSong(s, id, delta))}
          onPaste={(songs, how) =>
            updateSetlist((s) => (how === "replace" ? replaceSongs(s, songs) : mergeSongs(s, songs)))
          }
        />
      ) : (
        <SongbookPage charts={CHARTS} />
      )}
    </AppShell>
  );
}

export default App;
