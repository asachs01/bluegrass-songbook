import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { contrastRatio, parseTokens } from "../src/lib/contrast";

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");

// Light overrides dark; any token the light block omits is the dark value, so
// a forgotten override is caught as a (wrong) pair rather than skipped.
const dark = parseTokens(css, ":root");
const light = { ...dark, ...parseTokens(css, ':root[data-theme="light"]') };

/** [foreground token, background token, minimum ratio, what it is]. */
const PAIRS: [string, string, number, string][] = [
  ["--text-h", "--bg", 4.5, "headings on the page"],
  ["--text-h", "--surface", 4.5, "text on a card"],
  ["--text-h", "--code-bg", 4.5, "text on an inset (a button, a chip)"],
  ["--text", "--bg", 4.5, "muted text on the page"],
  ["--text", "--surface", 4.5, "muted text on a card"],
  ["--text", "--code-bg", 4.5, "muted text on an inset"],
  ["--accent-ink", "--bg", 4.5, "amber text on the page"],
  ["--accent-ink", "--surface", 4.5, "amber text on a card"],
  ["--accent-ink", "--code-bg", 4.5, "amber text on an inset"],
  ["--on-accent", "--accent", 4.5, "label on a primary button"],
  // A chart chord's box is coloured by its number: letter and numeral on each.
  ...["1", "4", "5", "other"].flatMap((tone): [string, string, number, string][] => [
    ["--text-h", `--deg-${tone}`, 4.5, `a chord letter on the ${tone} box`],
    [`--on-deg-${tone}`, `--deg-${tone}`, 4.5, `a chord numeral on the ${tone} box`],
  ]),
];

for (const [name, tokens] of [["dark", dark], ["light", light]] as const) {
  describe(`${name} theme contrast`, () => {
    it("defines every token the pairs use", () => {
      for (const [fg, bg] of PAIRS) {
        expect(tokens[fg], `${name} ${fg}`).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(tokens[bg], `${name} ${bg}`).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    });

    it.each(PAIRS)("%s on %s is at least %s:1 (%s)", (fg, bg, min) => {
      expect(contrastRatio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(min);
    });
  });
}

describe("the stylesheet cannot dim text out of the measured colors", () => {
  it("uses `opacity` only to dim a disabled control", () => {
    // The pairs above measure token against token. `opacity: 0.75` on a muted
    // label would blend it toward the background and drop it below AA while
    // every pair still passed, which is a failure this test cannot see in a
    // pair. So the hazard is made unwritable: the only opacity allowed is 0.45,
    // for a disabled control (exempt from WCAG contrast). The one rule that uses
    // it is `button:disabled`, below; any other opacity needs a deliberate change here.
    const values = [...css.matchAll(/(?:^|[^-\w])opacity:\s*([\d.]+)/g)].map((m) => m[1]);
    expect(values.every((v) => v === "0.45")).toBe(true);
  });

  it("dims a disabled button, so Prev and Next at the ends of the list do not look live", () => {
    // Without this a disabled <button> is painted by the bare `button` rule and looks
    // the same as a working one, so a player taps it and nothing happens.
    const body = /(?:^|\})\s*button:disabled\s*\{([^}]*)\}/m.exec(css)?.[1] ?? "";
    expect(body).toMatch(/opacity:\s*0\.45/);
    expect(body).toMatch(/cursor:\s*not-allowed/);
  });
});

describe("controls are never left to the browser's default colors", () => {
  it("styles every <button> from tokens, so the pairs above are what renders", () => {
    // A bare <button> sits on the browser's default grey, a pair the gate above
    // never measured.
    const base = /(?:^|\})\s*button\s*\{([^}]*)\}/m.exec(css)?.[1] ?? "";
    expect(base).toContain("background: var(--code-bg)");
    expect(base).toContain("color: var(--text-h)");
  });

  it("marks a pressed or current control with a border, not fill alone", () => {
    // Amber fill against its unpressed neighbor is 2.28:1 in light, below the
    // 3:1 a UI state needs; the border in --accent-ink (>= 5:1) carries it.
    for (const selector of ['[aria-pressed="true"]', '[aria-current="page"]']) {
      const block = new RegExp(`${selector.replace(/[[\]"=.]/g, "\\$&")}\\s*\\{([^}]*)\\}`, "g");
      const bodies = [...css.matchAll(block)].map((m) => m[1]);
      expect(bodies.length, selector).toBeGreaterThan(0);
      for (const body of bodies) expect(body, selector).toContain("var(--accent-ink)");
    }
  });
});
