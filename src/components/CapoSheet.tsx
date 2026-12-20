/**
 * The capo pop-up: the answer, the other ways to play the key, and the switch
 * to show the key's own chords. One screen, opened by tapping the capo card. The
 * player is told the capo and the chords outright; nothing here asks them to
 * work one out.
 */
import { chartKeyLabel } from "../lib/charts/inKey";
import type { ShapeOption } from "../lib/charts/capo";
import type { Way } from "../lib/charts/capoWays";
import type { ChartFile } from "../lib/charts/types";
import type { Key } from "../lib/pitch";
import { Sheet } from "./Sheet";

export function CapoSheet({
  chart, keyChoice, way, ways, noCapo, onPick, onNoCapo, onClose,
}: {
  chart: ChartFile;
  keyChoice: Key;
  /** The way in force, already resolved by the route. */
  way: ShapeOption;
  /** Every way to play `keyChoice`, usual first. */
  ways: readonly Way[];
  noCapo: boolean;
  onPick(way: ShapeOption): void;
  onNoCapo(on: boolean): void;
  onClose(): void;
}) {
  const shapes = chartKeyLabel(chart, way.shape);
  const sounds = chartKeyLabel(chart, keyChoice);
  const capoName = (capo: number) => (capo > 0 ? `Capo ${capo}` : "No capo");

  return (
    <Sheet title="Capo" close="Back to the song" onClose={onClose}>
      <p className="sheet-capo">
        <strong>{way.capo > 0 ? `Capo on fret ${way.capo}` : "No capo"}</strong>
        <span>{`Play ${shapes} shapes. It sounds in ${sounds}.`}</span>
      </p>

      {noCapo ? (
        <p className="capo-note">Showing the key's own chords, no capo. Switch back to pick a capo.</p>
      ) : (
        <>
          <h3 className="sheet-sub">{`Ways to play ${sounds}`}</h3>
          <div className="sheet-ways">
            {ways.map((w) => {
              const parts = [w.usual && "usual", w.capo === 0 && "actual chords"].filter(Boolean);
              return (
                <button
                  key={`${w.shape}${w.capo}`}
                  type="button"
                  aria-pressed={w.shape === way.shape && w.capo === way.capo}
                  onClick={() => onPick({ shape: w.shape, capo: w.capo })}
                >
                  <strong>{`${capoName(w.capo)} · ${chartKeyLabel(chart, w.shape)} shapes`}</strong>
                  {parts.length > 0 && <span>{parts.join(" · ")}</span>}
                </button>
              );
            })}
          </div>
        </>
      )}

      <h3 className="sheet-sub">Chords shown as</h3>
      <div className="sheet-levels capo-switch" role="group" aria-label="Chords shown as">
        <button type="button" aria-pressed={!noCapo} onClick={() => onNoCapo(false)}>
          Capo shapes
        </button>
        <button type="button" aria-pressed={noCapo} onClick={() => onNoCapo(true)}>
          No capo (actual chords)
        </button>
      </div>
    </Sheet>
  );
}
