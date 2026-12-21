import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");

/** Every declaration block whose selector list is exactly `selector`, joined. */
function rule(selector: string): string {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?:^|\\})\\s*${esc}\\s*\\{([^}]*)\\}`, "gm");
  return [...css.matchAll(re)].map((m) => m[1]).join("\n");
}

/** The text of every `@media (max-width: 600px)` block, joined. */
const narrow = [...css.matchAll(/@media \(max-width: 600px\)\s*\{([\s\S]*?)\n\}/g)]
  .map((m) => m[1])
  .join("\n");
/** The stylesheet with those blocks removed: what applies at every width. */
const outsideNarrow = css.replace(/@media \(max-width: 600px\)\s*\{([\s\S]*?)\n\}/g, "");

const px = (body: string, prop: string): number | null => {
  const hits = [...body.matchAll(new RegExp(`(?:^|[\\s;])${prop}:\\s*(\\d+)px`, "g"))];
  return hits.length ? Number(hits[hits.length - 1][1]) : null;
};

describe("touch targets", () => {
  it("the section nav wraps instead of scrolling sideways", () => {
    const nav = rule(".shell-nav");
    expect(nav).toMatch(/flex-wrap:\s*wrap/);
    expect(nav).not.toMatch(/overflow-x:\s*auto/);
  });

  it.each([
    ".shell-nav a",
    ".theme-toggle",
    ".shell-logo",
    ".setlist-add input,\n.tune-search",
    // The songbook is used in the seconds before a song starts.
    ".songbook-letters button",
    ".songbook-title",
  ])("%s is at least 44 px high", (selector) => {
    expect(px(rule(selector), "min-height"), selector).toBeGreaterThanOrEqual(44);
  });

  // The setlist is used one-handed, mid-song. Its buttons take their height from
  // the global `button` rule, so that rule is what keeps them at 44 px.
  it.each([
    "button",
    ".setlist-open",
    ".setlist-back,\n.setlist-songbook,\n.setlist-pager-link",
    ".setlist-result-open",
    ".setlist-result-add",
    ".setlist-jamkey,\n.setlist-capo",
    ".sheet-levels button",
    // Opened on purpose, not mid-song, and four of them must fit a 640 px screen.
    ".sheet-ways button",
    ".paste-use,\n.paste-add,\n.paste-clear",
  ])("setlist control %j is at least 44 px high", (selector) => {
    expect(px(rule(selector), "min-height"), selector).toBeGreaterThanOrEqual(44);
  });

  // The ones hit mid-song, without looking: taller than a normal target.
  it.each([
    ".setlist-pager button,\n.setlist-pager-link",
    ".sheet-close",
    ".sheet-keys button",
  ])("%j is at least 56 px high", (selector) => {
    expect(px(rule(selector), "min-height"), selector).toBeGreaterThanOrEqual(56);
  });

  // A <button> is border-box by default and an <a> is not, so a link's 1 px
  // border added 2 px to its 56 px (58 px), the pager came out 2 px taller than
  // its buttons, and the tightest song scrolled 24 px instead of 22 (measured at
  // 360x640 on Fox on the Run). Border-box makes a link the same 56 px.
  it("the pager's links are border-box, so they are as tall as its buttons", () => {
    expect(rule(".setlist-pager button,\n.setlist-pager-link")).toMatch(/box-sizing:\s*border-box/);
  });

  // Flex shares out what is left after padding and border, so a gap without the
  // buttons' padding is narrower than they are and Prev and Next shift by a few
  // pixels. Measured in the browser, not seen in the markup.
  it("the gap between Prev and Next takes the pager buttons' padding", () => {
    const padding = (body: string) => body.match(/padding:\s*([^;]+);/)?.[1];
    expect(padding(rule(".setlist-pager-gap"))).toBeDefined();
    expect(padding(rule(".setlist-pager-gap"))).toBe(
      padding(rule(".setlist-pager button,\n.setlist-pager-link")),
    );
  });

  it.each([".setlist-row button", ".setlist-result-add", ".songbook-letters button"])(
    "button %s is at least 44 px wide",
    (selector) => {
      expect(px(rule(selector), "min-width"), selector).toBeGreaterThanOrEqual(44);
    },
  );

  it("the header scrolls away on a phone and stays sticky on desktop", () => {
    expect(rule(".shell-bar")).toMatch(/position:\s*sticky/);
    expect(narrow).toMatch(/\.shell-bar\s*\{[^}]*position:\s*static/);
  });

  // Glanced at mid-song: the whole header goes, and "‹ List" or "‹ Songbook" leads back.
  it.each(["setlist-song", "songbook-song"])("the header is hidden on %s on a phone only", (route) => {
    expect(narrow).toMatch(
      new RegExp(`\\.shell-bar\\[data-route="${route}"\\][^{}]*\\{[^}]*display:\\s*none`),
    );
    expect(outsideNarrow).not.toContain(`[data-route="${route}"]`);
  });

  it("the section nav is hidden on the setlist itself on a phone only", () => {
    expect(narrow).toMatch(/\.shell-bar\[data-route="setlist"\]\s+\.shell-nav\s*\{[^}]*display:\s*none/);
    expect(outsideNarrow).not.toMatch(/\[data-route="setlist"\]/);
  });

  // The theme switch lives in the header and nowhere else, and the Songbook is
  // the front page: hiding the whole header there would leave a phone with no
  // way to change the theme from the first screen.
  it("the Songbook's front page keeps the header's brand and theme switch on a phone", () => {
    expect(narrow).toMatch(/\.shell-bar\[data-route="songbook"\]\s+\.shell-nav\s*\{[^}]*display:\s*none/);
    expect(narrow).not.toMatch(/\.shell-bar\[data-route="songbook"\]\s*[,{]/);
  });

  it("the sides clear a landscape notch: the body pads by the safe-area insets", () => {
    const body = rule("body");
    expect(body).toMatch(/padding-left:\s*env\(safe-area-inset-left\)/);
    expect(body).toMatch(/padding-right:\s*env\(safe-area-inset-right\)/);
  });

  it("the brand and the theme toggle share one header row on a phone", () => {
    const logo = narrow.match(/\.shell-logo\s*\{([^}]*)\}/)?.[1] ?? "";
    // basis 0 and shrinkable: the brand can never push the toggle onto a second row
    expect(logo).toMatch(/flex:\s*1 1 0/);
    expect(logo).toMatch(/min-width:\s*0/);
    expect(logo).toMatch(/font-size:/);
    // text-overflow does nothing on a flex container, so the text sits in a span that clips
    const text = rule(".shell-logo-text");
    expect(text).toMatch(/overflow:\s*hidden/);
    expect(text).toMatch(/text-overflow:\s*ellipsis/);
    expect(text).toMatch(/white-space:\s*nowrap/);
    expect(text).toMatch(/min-width:\s*0/);
    // the 44 px targets survive, and the wide layout's rules are not overridden
    expect(px(rule(".shell-logo"), "min-height")).toBeGreaterThanOrEqual(44);
    expect(narrow).not.toMatch(/\.theme-toggle\s*\{[^}]*(?:min-height|display:\s*none)/);
    expect(rule(".theme-toggle")).toMatch(/flex:\s*none/);
    expect(px(rule(".theme-toggle"), "min-height")).toBeGreaterThanOrEqual(44);
    expect(px(rule(".theme-toggle"), "min-width")).toBeGreaterThanOrEqual(44);
  });
});

// A rule for a class no component uses is dead weight a reader has to work
// around, and the sign of a feature half cut out or half added. The classes the
// markup builds from a value (`chart-deg-${tone}`) are matched by their prefix.
describe("the stylesheet has no rule for a class the app does not use", () => {
  const DYNAMIC_PREFIXES = ["chart-deg-"];
  const componentsDir = new URL("../src/components/", import.meta.url);
  const sources = [
    ...readdirSync(componentsDir)
      .filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"))
      .map((f) => readFileSync(new URL(f, componentsDir), "utf8")),
    readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8"),
  ].join("\n");
  const words = new Set(sources.match(/[A-Za-z][\w-]*/g));

  /** Every class named in a selector, comments and declarations left out. */
  const classes = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{};]+)\{/g)]
    .map((m) => m[1])
    .filter((prelude) => !prelude.trim().startsWith("@"))
    .flatMap((prelude) => [...prelude.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]));

  it("finds the classes it checks", () => {
    expect(classes.length).toBeGreaterThan(50);
    expect(classes).toContain("setlist-pager-link");
  });

  it.each([...new Set(classes)])(".%s is used by a component", (cls) => {
    const used = words.has(cls) || DYNAMIC_PREFIXES.some((p) => cls.startsWith(p) && words.has(p));
    expect(used, `.${cls} is in the stylesheet but in no component`).toBe(true);
  });
});
