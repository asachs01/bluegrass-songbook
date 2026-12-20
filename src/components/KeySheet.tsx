/**
 * The twelve keys, as a pop-up over the song so the player never loses their
 * place. Each key says what the capo will be before it is picked.
 */
import { resolveWay, type CapoPrefs } from "../lib/charts/capoWays";
import { chartKeyLabel } from "../lib/charts/inKey";
import type { ChartFile } from "../lib/charts/types";
import { KEYS, type Key } from "../lib/pitch";
import { Sheet } from "./Sheet";

export function KeySheet({
  chart, chosen, prefs, onPick, onClose,
}: {
  chart: ChartFile;
  chosen: Key;
  /** So each key shows the way it will really use: the player's pick, or no capo. */
  prefs: CapoPrefs;
  onPick(key: Key): void;
  onClose(): void;
}) {
  return (
    <Sheet title="Jam key" close="Back to the song" onClose={onClose}>
      <div className="sheet-keys">
        {KEYS.map((key) => {
          const { shape, capo } = resolveWay(key, chart.mode, prefs);
          return (
            <button key={key} type="button" aria-pressed={key === chosen} onClick={() => onPick(key)}>
              <strong>{chartKeyLabel(chart, key)}</strong>
              <span>{`${capo > 0 ? `Capo ${capo}` : "No capo"} · ${chartKeyLabel(chart, shape)} shapes`}</span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
