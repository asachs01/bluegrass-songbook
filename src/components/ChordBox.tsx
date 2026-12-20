import { degreeTone } from "../lib/charts/chord";

/**
 * One chord as the player reads it: the letter, its number under it, coloured by
 * that number. It is only read, never pressed: a chord on the page is not a control.
 */
export function ChordBox({ letter, numeral }: { letter: string; numeral: string }) {
  return (
    <span className={`chart-chord chart-deg-${degreeTone(numeral)}`}>
      <span className="chart-letter">{letter}</span>
      <span className="chart-numeral">{numeral}</span>
    </span>
  );
}
