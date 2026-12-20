import { describe, it, expect } from "vitest";
import { contrastRatio, parseTokens } from "./contrast";

describe("contrastRatio", () => {
  it("is 21 for black on white and 1 for a color on itself", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#336699", "#336699")).toBeCloseTo(1, 5);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#0F1115", "#E7E9EE")).toBeCloseTo(contrastRatio("#E7E9EE", "#0F1115"), 6);
  });

  it("matches a published value: #777 on white is about 4.48", () => {
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });
});

describe("parseTokens", () => {
  const css = `
    :root { --bg: #0F1115; --text: #E7E9EE; font: 18px sans-serif; }
    :root[data-theme="light"] { --bg: #FBF8F3; }
  `;
  it("reads the custom properties of one selector block", () => {
    expect(parseTokens(css, ":root")).toEqual({ "--bg": "#0F1115", "--text": "#E7E9EE" });
    expect(parseTokens(css, ':root[data-theme="light"]')).toEqual({ "--bg": "#FBF8F3" });
  });

  it("returns an empty object for a selector that is not there", () => {
    expect(parseTokens(css, ".nope")).toEqual({});
  });
});
