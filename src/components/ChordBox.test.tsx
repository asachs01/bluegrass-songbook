import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ChordBox } from "./ChordBox";

describe("ChordBox", () => {
  it("shows the letter with its number under it, coloured by the number", () => {
    expect(renderToStaticMarkup(<ChordBox letter="G" numeral="IV" />)).toBe(
      '<span class="chart-chord chart-deg-4"><span class="chart-letter">G</span><span class="chart-numeral">IV</span></span>',
    );
    expect(renderToStaticMarkup(<ChordBox letter="Am" numeral="vi" />)).toContain("chart-deg-other");
  });

  // A chord on the page is only read, so it is not a control.
  it("is a plain box, not a button", () => {
    expect(renderToStaticMarkup(<ChordBox letter="D" numeral="I" />)).not.toContain("<button");
  });
});
