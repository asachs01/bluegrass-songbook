import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { KeySheet } from "./KeySheet";
import { NO_PREFS, withNoCapo, withPick, type CapoPrefs } from "../lib/charts/capoWays";
import { ANGELINE, MINOR_SONG } from "../lib/charts/fixtures";

describe("KeySheet", () => {
  const html = (chart = ANGELINE, prefs: CapoPrefs = NO_PREFS) =>
    renderToStaticMarkup(
      <KeySheet chart={chart} chosen="A" prefs={prefs} onPick={() => {}} onClose={() => {}} />,
    );

  // The list tells you what the capo will be before you pick the key, picks included.
  it("shows the way a key will use: a pick, or no capo at all", () => {
    const picked = withPick(NO_PREFS, "A", "major", { shape: "E", capo: 5 });
    expect(html(ANGELINE, picked)).toContain("<strong>A</strong><span>Capo 5 · E shapes</span>");
    expect(html(ANGELINE, picked)).toContain("<strong>B</strong><span>Capo 4 · G shapes</span>");
    const off = withNoCapo(picked, true);
    expect(html(ANGELINE, off)).toContain("<strong>Eb</strong><span>No capo · Eb shapes</span>");
    expect(html(MINOR_SONG, off)).toContain("<strong>Bbm</strong><span>No capo · Bbm shapes</span>");
  });

  it("offers all twelve keys, with only the chosen one pressed", () => {
    const out = html();
    expect(out.match(/aria-pressed="/g)).toHaveLength(12);
    expect(out.match(/aria-pressed="true"/g)).toHaveLength(1);
  });

  it("tells you each key's capo and shapes before you pick it", () => {
    expect(html()).toContain(
      '<button type="button" aria-pressed="true"><strong>A</strong><span>Capo 2 · G shapes</span></button>',
    );
    expect(html()).toContain("<strong>G</strong><span>No capo · G shapes</span>");
  });

  it("names a minor song's keys and shapes with the m", () => {
    expect(html(MINOR_SONG)).toContain("<strong>Am</strong><span>No capo · Am shapes</span>");
  });

  it("is a titled sheet with one way back", () => {
    const out = html();
    expect(out).toContain("<h2>Jam key</h2>");
    expect(out).toContain('<button type="button" class="sheet-close">Back to the song</button>');
  });
});
