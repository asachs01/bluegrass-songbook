import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Sheet } from "./Sheet";

describe("Sheet", () => {
  it("is a titled dialog with one button that leaves, saying what it was given", () => {
    const out = renderToStaticMarkup(
      <Sheet title="Capo" close="Back to the song" onClose={() => {}}>
        <p>inside</p>
      </Sheet>,
    );
    expect(out).toContain('<dialog class="sheet" aria-label="Capo">');
    expect(out).toContain("<h2>Capo</h2>");
    expect(out).toContain("<p>inside</p>");
    expect(out).toContain('<button type="button" class="sheet-close">Back to the song</button>');
  });
});
