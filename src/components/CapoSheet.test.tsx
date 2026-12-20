import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CapoSheet } from "./CapoSheet";
import { waysFor } from "../lib/charts/capoWays";
import { ANGELINE, MINOR_SONG } from "../lib/charts/fixtures";

type Props = Partial<Parameters<typeof CapoSheet>[0]>;
const sheet = (props: Props = {}) => {
  const chart = props.chart ?? ANGELINE;
  const keyChoice = props.keyChoice ?? "A";
  return renderToStaticMarkup(
    <CapoSheet
      chart={chart}
      keyChoice={keyChoice}
      way={{ shape: "G", capo: 2 }}
      ways={waysFor(keyChoice, chart.mode)}
      noCapo={false}
      onPick={() => {}}
      onNoCapo={() => {}}
      onClose={() => {}}
      {...props}
    />,
  );
};
/** The buttons in the list of ways: [label, parts, pressed]. */
const ways = (out: string) =>
  [
    ...out.matchAll(
      /<button type="button" aria-pressed="(\w+)"><strong>((?:Capo \d|No capo) · [^<]*)<\/strong>(?:<span>([^<]*)<\/span>)?<\/button>/g,
    ),
  ].map((m) => [m[2], m[3] ?? "", m[1]]);

describe("CapoSheet", () => {
  it("states the answer first, as the song screen does", () => {
    const out = sheet();
    expect(out).toContain("<h2>Capo</h2>");
    expect(out).toContain(
      '<p class="sheet-capo"><strong>Capo on fret 2</strong><span>Play G shapes. It sounds in A.</span></p>',
    );
    expect(sheet({ way: { shape: "A", capo: 0 } })).toContain(
      '<p class="sheet-capo"><strong>No capo</strong><span>Play A shapes. It sounds in A.</span></p>',
    );
  });

  // The pop-up is the ways, the switch and the answer. No explanation of the
  // arithmetic and no break idea: neither is in this app.
  it("is the ways and the switch, with no why and no break idea", () => {
    const out = sheet();
    expect(out).toContain("Ways to play");
    expect(out).toContain("Chords shown as");
    expect(out).toContain("actual chords");
    expect(out).not.toContain("Why?");
    expect(out).not.toContain("capo-why");
    expect(out).not.toContain("capo-row");
    expect(out).not.toContain("break idea");
  });

  it("lists the key's ways, usual first, with only the one in force pressed", () => {
    expect(ways(sheet())).toEqual([
      ["Capo 2 · G shapes", "usual", "true"],
      ["No capo · A shapes", "actual chords", "false"],
      ["Capo 5 · E shapes", "", "false"],
    ]);
    expect(sheet()).toContain('<h3 class="sheet-sub">Ways to play A</h3>');
  });

  it("names a minor song's shapes and key with the m throughout", () => {
    const out = sheet({ chart: MINOR_SONG, keyChoice: "G", way: { shape: "E", capo: 3 } });
    expect(out).toContain("Play Em shapes. It sounds in Gm.");
    expect(out).toContain("Ways to play Gm");
    expect(ways(out).map(([label]) => label)).toEqual([
      "Capo 3 · Em shapes", "No capo · Gm shapes", "Capo 5 · Dm shapes",
    ]);
  });

  it("offers the switch between capo shapes and the actual chords", () => {
    const group = (pressed: [string, string]) =>
      '<div class="sheet-levels capo-switch" role="group" aria-label="Chords shown as">' +
      `<button type="button" aria-pressed="${pressed[0]}">Capo shapes</button>` +
      `<button type="button" aria-pressed="${pressed[1]}">No capo (actual chords)</button></div>`;
    expect(sheet()).toContain(group(["true", "false"]));
    expect(sheet({ noCapo: true, way: { shape: "A", capo: 0 } })).toContain(group(["false", "true"]));
  });

  // A pick made while the switch is on would change nothing on the screen.
  it("while the switch is on, offers no ways to pick and says why", () => {
    const out = sheet({ noCapo: true, way: { shape: "A", capo: 0 } });
    expect(out).not.toContain("sheet-ways");
    expect(out).toContain("Showing the key&#x27;s own chords, no capo. Switch back to pick a capo.");
  });

  it("has one way back", () => {
    expect(sheet()).toContain('<button type="button" class="sheet-close">Back to the song</button>');
  });
});
