import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { THEME_KEY } from "../src/lib/themeKey";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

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

  it("declares a dark theme-color", () => {
    expect(html).toContain('<meta name="theme-color" content="#0F1115"');
  });
});
