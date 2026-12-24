import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { THEME_KEY } from "../src/lib/themeKey";
import { THEME_COLOR } from "../src/lib/themeColor";
import { parseTokens } from "../src/lib/contrast";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");

const THEME_COLOR_TAG = '<meta name="theme-color"';
const inlineScript = /<script\b(?![^>]*\ssrc\s*=)[^>]*>([\s\S]*?)<\/script>/i.exec(html)?.[1] ?? "";

/**
 * Runs the page's inline script against a stand-in page, as the browser does
 * before first paint, and returns what it left behind. `storage` is whatever
 * `localStorage` is: a working store, one that throws, or nothing at all.
 */
function runInlineScript(storage: unknown) {
  const bar: { color: string } = { color: THEME_COLOR.dark };
  const tag = {
    setAttribute: (name: string, value: string) => {
      if (name === "content") bar.color = value;
    },
  };
  const page = {
    documentElement: { dataset: {} as Record<string, string> },
    querySelector: (selector: string) => (selector === 'meta[name="theme-color"]' ? tag : null),
  };
  runInNewContext(inlineScript, { document: page, localStorage: storage });
  return { theme: page.documentElement.dataset.theme, bar: bar.color };
}

describe("index.html", () => {
  it("sets the theme before first paint, from the same key the app writes", () => {
    // Two copies of one string can drift; this pins the inline script to the
    // module's constant, so a renamed key fails here instead of flashing.
    expect(html).toContain(`localStorage.getItem("${THEME_KEY}")`);
    expect(html).toContain("document.documentElement.dataset.theme");
  });

  it("falls back to dark inside a catch", () => {
    expect(html).toMatch(/catch\s*\(\s*\w*\s*\)\s*\{\s*document\.documentElement\.dataset\.theme\s*=\s*"dark"/);
  });

  it("declares a dark theme-color, the default, ahead of the script that may change it", () => {
    expect(html).toContain(`${THEME_COLOR_TAG} content="${THEME_COLOR.dark}"`);
    // The script looks the tag up as it runs, so the tag has to be above it.
    expect(html.indexOf(THEME_COLOR_TAG)).toBeGreaterThan(-1);
    expect(html.indexOf(THEME_COLOR_TAG)).toBeLessThan(html.indexOf("<script>"));
  });
});

describe("the browser bar's colour", () => {
  it("is each theme's page background, so the bar and the page match", () => {
    expect(THEME_COLOR.dark.toLowerCase()).toBe(parseTokens(css, ":root")["--bg"].toLowerCase());
    expect(THEME_COLOR.light.toLowerCase()).toBe(parseTokens(css, ':root[data-theme="light"]')["--bg"].toLowerCase());
  });

  it("is light on first paint when the stored theme is light", () => {
    expect(runInlineScript({ getItem: () => "light" })).toEqual({ theme: "light", bar: THEME_COLOR.light });
  });

  it("is dark on first paint when nothing is stored", () => {
    expect(runInlineScript({ getItem: () => null })).toEqual({ theme: "dark", bar: THEME_COLOR.dark });
  });

  it("is dark on first paint when storage throws or is absent", () => {
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    expect(runInlineScript(blocked)).toEqual({ theme: "dark", bar: THEME_COLOR.dark });
    expect(runInlineScript(undefined)).toEqual({ theme: "dark", bar: THEME_COLOR.dark });
  });
});
