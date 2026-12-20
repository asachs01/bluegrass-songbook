import { afterEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";

afterEach(() => vi.unstubAllGlobals());

/**
 * The app as it renders at an address. In `environment: "node"` there is no
 * window, so one is stubbed with just the hash; effects do not run in a static
 * render, so this is the first paint, which is what a bookmark gets.
 */
function at(hash: string): string {
  vi.stubGlobal("window", { location: { hash } });
  const html = renderToStaticMarkup(<App />);
  vi.unstubAllGlobals();
  return html;
}

const SONGBOOK = 'aria-label="Search songs"';
const SETLIST_LIST = 'aria-label="Add a song"';

describe("App with no window", () => {
  // That is also what makes it safe to prerender.
  it("renders the songbook, not a blank page", () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain(SONGBOOK);
    expect(html).toContain("songbook-letters");
    expect(html).toContain("Bluegrass Songbook");
  });
});

describe("App at an address", () => {
  // A stale bookmark or an old link is an ordinary event: it opens something
  // useful, never a blank page.
  it("opens the songbook for a song that is not there, an address it does not know, or nothing at all", () => {
    for (const hash of ["#/songbook/not-a-song", "#/other/thing%3Ax", "", "#", "#/", "#/x/y", "#/songbook/%"]) {
      const html = at(hash);
      expect(html, JSON.stringify(hash)).not.toBe("");
      expect(html, JSON.stringify(hash)).toContain(SONGBOOK);
      expect(html, JSON.stringify(hash)).not.toContain('class="setlist-song"');
    }
  });

  it("opens the setlist list for a setlist song that is not there", () => {
    for (const hash of ["#/setlist/not-a-song", "#/setlist/%", "#/setlist"]) {
      const html = at(hash);
      expect(html, hash).toContain(SETLIST_LIST);
      expect(html, hash).not.toContain('class="setlist-song"');
    }
  });

  // The header's data-route is what hides the header on a phone: it must say
  // what is shown, or a mistyped song address leaves the first screen with no
  // brand and no theme switch.
  it("labels a song address that names no song as its list, not as a song", () => {
    for (const [hash, kind] of [["#/songbook/not-a-song", "songbook"], ["#/setlist/not-a-song", "setlist"]]) {
      const html = at(hash);
      expect(html, hash).toContain(`data-route="${kind}"`);
      expect(html, hash).not.toContain('data-route="songbook-song"');
      expect(html, hash).not.toContain('data-route="setlist-song"');
    }
  });

  it("opens a song from the songbook as a song that leads back to the songbook", () => {
    const html = at("#/songbook/old-home-place");
    expect(html).toContain('class="setlist-song"');
    expect(html).toContain("‹ Songbook");
    expect(html).toContain('data-route="songbook-song"');
    expect(html).not.toMatch(/Prev|Next/);
  });

  it("opens a song from the setlist as a song that leads back to the list", () => {
    const html = at("#/setlist/old-home-place");
    expect(html).toContain('class="setlist-song"');
    expect(html).toContain("‹ List");
    expect(html).toContain('data-route="setlist-song"');
  });

  // The Songbook is given no setlist: opening a song there must not add it.
  it("does not put a song in the setlist by showing it from the songbook", () => {
    expect(at("#/songbook/old-home-place")).not.toContain("In list");
    expect(at("#/setlist")).toContain("No songs yet");
  });
});
