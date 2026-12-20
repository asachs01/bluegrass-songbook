/**
 * The failure to fear most: the card and the chords in different shapes. This
 * renders every song, in every key, in every way the player can pick, the way a
 * route joins them, and checks the card and the chords say the same thing.
 */
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SetlistSong } from "./SetlistSong";
import { CHARTS } from "../lib/charts";
import { capoLabel } from "../lib/charts/capo";
import { NO_PREFS, resolveWay, waysFor, withPick } from "../lib/charts/capoWays";
import { chartInKey } from "../lib/charts/inKey";
import { KEYS } from "../lib/pitch";

const letters = (out: string) =>
  [...out.matchAll(/<span class="chart-letter">([^<]*)<\/span>/g)].map((m) => m[1]);

describe("every song, in every key, in every way", () => {
  it("draws the same shapes in the card and in the chords", () => {
    let rendered = 0;
    for (const chart of CHARTS) {
      for (const key of KEYS) {
        for (const picked of waysFor(key, chart.mode)) {
          const id = `${chart.slug} ${key} ${picked.shape}${picked.capo}`;
          const prefs = withPick(NO_PREFS, key, chart.mode, picked);
          const way = resolveWay(key, chart.mode, prefs);
          expect(way, id).toEqual({ shape: picked.shape, capo: picked.capo });

          const out = renderToStaticMarkup(
            <SetlistSong chart={chart} keyChoice={key} way={way} prefs={prefs} onPrefs={() => {}} onKey={() => {}} />,
          );
          const card = capoLabel(way, chart.mode);
          expect(out, id).toContain(`<span>${card.label}</span><strong>${card.value}</strong>`);
          expect(letters(out), id).toEqual(chartInKey(chart, way.shape).flatMap((s) => s.bars.flat()));
          rendered += 1;
        }
      }
    }
    // The loop is silent over an empty catalogue.
    expect(rendered).toBeGreaterThan(0);
  });
});
