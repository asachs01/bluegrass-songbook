/**
 * One song at a jam. Glanced at with a guitar in hand, so it states the answer:
 * where the capo goes, the chords to finger and each one's number, the whole
 * song on one screen. The key and the ways to play it open over the song; Prev
 * and Next are pinned under it, or the way back to the Songbook.
 */
import { useState, type CSSProperties } from "react";
import { capoLabel, type ShapeOption } from "../lib/charts/capo";
import { waysFor, withNoCapo, withPick, type CapoPrefs } from "../lib/charts/capoWays";
import { chartInKey, chartKeyLabel, chartRows } from "../lib/charts/inKey";
import type { Chart } from "../lib/charts/types";
import type { Key } from "../lib/pitch";
import { formatRoute } from "../lib/route";
import { CapoSheet } from "./CapoSheet";
import { ChordBox } from "./ChordBox";
import { KeySheet } from "./KeySheet";

/** A neighbour as a link, or a disabled button at either end of the list. */
function Pager({ label, slug }: { label: string; slug?: string }) {
  return slug ? (
    <a className="setlist-pager-link" href={formatRoute({ kind: "setlist", slug })}>
      {label}
    </a>
  ) : (
    <button type="button" disabled>
      {label}
    </button>
  );
}

/** Where a song was opened from, and so where it leads back to. */
const HOMES = {
  setlist: { href: formatRoute({ kind: "setlist" }), back: "‹ List", bar: "Songs in the setlist" },
  songbook: { href: formatRoute({ kind: "songbook" }), back: "‹ Songbook", bar: "Songbook" },
} as const;

export function SetlistSong({
  chart, keyChoice, way, prefs, onPrefs, prevSlug, nextSlug, position, onKey, from = "setlist",
}: {
  /** From the songbook there is no Prev or Next: the next pick is random. */
  from?: keyof typeof HOMES;
  chart: Chart;
  /** The key it sounds in. */
  keyChoice: Key;
  /**
   * The shapes to finger and where the capo goes, resolved once by the route
   * (`resolveWay`). The card and the chords read this and nothing else, so they
   * cannot disagree.
   */
  way: ShapeOption;
  /** What the player picked on this phone; the capo pop-up changes it. */
  prefs: CapoPrefs;
  onPrefs(prefs: CapoPrefs): void;
  prevSlug?: string;
  nextSlug?: string;
  /** Zero-based index in the setlist, and its length; absent when the song is not in the list. */
  position?: { index: number; total: number };
  onKey(key: Key): void;
}) {
  const [sheet, setSheet] = useState<"key" | "capo">();
  const close = () => setSheet(undefined);
  const card = capoLabel(way, chart.mode);
  const sounds = chartKeyLabel(chart, keyChoice);
  const sections = chartInKey(chart, way.shape);
  const home = HOMES[from];

  return (
    <article className="setlist-song">
      <div className="setlist-bar">
        <a className="setlist-back" href={home.href}>
          {home.back}
        </a>
        <h1>{chart.title}</h1>
        <span className="setlist-position">
          {position && `${position.index + 1} of ${position.total}`}
        </span>
      </div>

      <div className="setlist-top">
        <button type="button" className="setlist-jamkey" onClick={() => setSheet("key")}>
          <span>Jam key</span>
          <strong>{sounds}</strong>
        </button>
        <button type="button" className="setlist-capo" onClick={() => setSheet("capo")}>
          <span>{card.label}</span>
          <strong>{card.value}</strong>
        </button>
      </div>

      <div
        className="chart"
        style={{ "--rows": chartRows(chart), "--parts": sections.length } as CSSProperties}
      >
        {sections.map((section, si) => (
          <section
            className="chart-section"
            key={si}
            style={{ "--section-rows": Math.ceil(section.bars.length / 4) } as CSSProperties}
          >
            <h2 className="chart-part">{section.label}</h2>
            <ol className="chart-bars">
              {section.bars.map((bar, bi) => (
                <li className={bar.length === 2 ? "chart-bar chart-split" : "chart-bar"} key={bi}>
                  {bar.map((letter, ci) => (
                    <ChordBox key={ci} letter={letter} numeral={chart.sections[si].bars[bi][ci]} />
                  ))}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <nav className="setlist-pager" aria-label={home.bar}>
        {from === "songbook" ? (
          <a className="setlist-pager-link" href={home.href}>
            Songbook
          </a>
        ) : (
          <>
            <Pager label="‹ Prev" slug={prevSlug} />
            {/* Holds the middle, so Prev and Next stay where a thumb expects them. */}
            <span className="setlist-pager-gap" aria-hidden="true" />
            <Pager label="Next ›" slug={nextSlug} />
          </>
        )}
      </nav>

      {sheet === "capo" && (
        <CapoSheet
          chart={chart}
          keyChoice={keyChoice}
          way={way}
          ways={waysFor(keyChoice, chart.mode)}
          noCapo={prefs.noCapo}
          onPick={(picked) => {
            onPrefs(withPick(prefs, keyChoice, chart.mode, picked));
            close();
          }}
          // The switch stays open: the player watches the card change under it.
          onNoCapo={(on) => onPrefs(withNoCapo(prefs, on))}
          onClose={close}
        />
      )}
      {sheet === "key" && (
        <KeySheet
          chart={chart}
          chosen={keyChoice}
          prefs={prefs}
          onPick={(key) => {
            onKey(key);
            close();
          }}
          onClose={close}
        />
      )}
    </article>
  );
}
