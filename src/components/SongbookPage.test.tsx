import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SongbookView } from "./SongbookPage";
import { CHARTS } from "../lib/charts";
import { ANGELINE } from "../lib/charts/fixtures";
import type { Chart } from "../lib/charts/types";

const titled = (title: string): Chart => ({
  ...ANGELINE,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
});
const charts = [
  "Old Home Place", "I'll Fly Away", "Will the Circle Be Unbroken", "Katy Daly",
].map(titled);

type Props = Partial<Parameters<typeof SongbookView>[0]>;
const view = (props: Props = {}) =>
  renderToStaticMarkup(
    <SongbookView
      charts={charts}
      query=""
      focused={false}
      onLetter={() => {}}
      onQuery={() => {}}
      onFocus={() => {}}
      {...props}
    />,
  );

describe("SongbookView", () => {
  // Punctuation asks for nothing, but a box with something in it must answer: the
  // letters fold away while it holds text, so silence would leave a blank screen.
  it("says no songs match for a query of only punctuation", () => {
    for (const query of ["!!!", "'", "- ", "?!"]) {
      const out = view({ query });
      expect(out, JSON.stringify(query)).toContain("No songs match.");
      expect(out, JSON.stringify(query)).not.toContain("songbook-title");
    }
  });

  it("says nothing for a query of only spaces, and shows the letters", () => {
    const out = view({ query: "   " });
    expect(out).toContain("songbook-letters");
    expect(out).not.toContain("No songs match.");
  });

  it("has the way to the setlist, a button per letter, and no list until one is picked", () => {
    const out = view();
    expect(out).toContain('<a class="setlist-songbook" href="#/setlist">Setlist</a>');
    expect(out).not.toContain("‹ Home");
    expect([...out.matchAll(/aria-pressed="false">(\w)<\/button>/g)].map((m) => m[1])).toEqual(
      ["I", "K", "O", "W"],
    );
    expect(out).not.toContain("songbook-title");
  });

  // Nothing typed yet asks for nothing: the letters show, no song is guessed at.
  it("renders the letters, and no songs and no complaint, for an empty query", () => {
    for (const set of [charts, CHARTS]) {
      const out = view({ charts: set, query: "" });
      expect(out).toContain("songbook-letters");
      expect(out).not.toContain("songbook-title");
      expect(out).not.toContain("No songs match.");
    }
  });

  it("lists the picked letter's songs as plain links", () => {
    const out = view({ letter: "O" });
    expect(out).toContain('aria-pressed="true">O</button>');
    expect(out).toContain('aria-label="Songs under O"');
    expect(out).toContain(
      '<a class="songbook-title" href="#/songbook/old-home-place">Old Home Place</a>',
    );
    expect(out).not.toContain("Fly Away");
  });

  // The letters fold away so the keyboard hides less.
  it("folds the letters away while the box is in use", () => {
    const focused = view({ focused: true, letter: "O" });
    expect(focused).not.toContain("songbook-letters");
    expect(focused).not.toContain("songbook-title");
    expect(view({ query: "home" })).not.toContain("songbook-letters");
  });

  it("finds any part of a title, ignoring punctuation", () => {
    expect(view({ query: "ill fly" })).toContain('href="#/songbook/i-ll-fly-away"');
    expect(view({ query: "circle" })).toContain("Will the Circle Be Unbroken");
    expect(view({ query: "home place" })).toContain("Old Home Place");
  });

  it("lists nothing for a query with no letters or digits", () => {
    for (const query of ["'", "   "]) {
      expect(view({ query })).not.toContain("songbook-title");
    }
    expect(view({ query: "   " })).toContain("songbook-letters");
  });

  it("says when nothing matches", () => {
    expect(view({ query: "zzz" })).toContain("No songs match.");
  });

  // A title said another way still gets found, and only a guess says it is one.
  it("finds a title said with a leading The or a skipped word, as a plain match", () => {
    for (const query of ["the old home place", "circle unbroken"]) {
      const out = view({ query });
      expect(out, query).toContain('aria-label="Matching songs"');
      expect(out, query).not.toContain("Closest");
    }
    expect(view({ query: "the old home place" })).toContain("Old Home Place");
  });

  it("offers the closest song, and says it is a guess, when no title holds every word", () => {
    const out = view({ query: "katie daly" });
    expect(out).toContain('<p class="setlist-note">No exact match. Closest:</p>');
    expect(out).toContain('aria-label="Closest songs"');
    expect(out).toContain('<a class="songbook-title" href="#/songbook/katy-daly">Katy Daly</a>');
    expect(out).not.toContain("No songs match.");
  });
});
