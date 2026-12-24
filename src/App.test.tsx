import { afterEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import jamFile from "../content/setlist.json";
import App from "./App";
import type { JamList } from "./lib/jamList";

afterEach(() => vi.unstubAllGlobals());

/**
 * The app as it renders at an address. In `environment: "node"` there is no
 * window, so one is stubbed with just the hash; effects do not run in a static
 * render, so this is the first paint, which is what a bookmark gets.
 */
function at(hash: string, localStorage?: { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }): string {
  vi.stubGlobal("window", { location: { hash }, localStorage });
  const html = renderToStaticMarkup(<App />);
  vi.unstubAllGlobals();
  return html;
}

const SONGBOOK = 'aria-label="Search songs"';
const SETLIST_LIST = "<h1>Setlist</h1>";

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

  // Phones that used the app before the maintainer set the week's list still hold a
  // `songbook.setlist.v1` record, the list they built. It is left where it is: not
  // read into this week's list, and not deleted, so the key it was kept under is not
  // reused and nothing is lost if the record is ever wanted again.
  it("ignores a setlist an earlier version saved, and does not delete it", () => {
    const OLD_KEY = "songbook.setlist.v1";
    const shipped = (jamFile as unknown as JamList).songs[0];
    const old = JSON.stringify({
      schemaVersion: 1,
      entries: [
        { id: "chart:old-home-place", key: "A" },
        // A song that is in this week's list, in a key other than the leader's.
        { id: `chart:${shipped.slug}`, key: shipped.key === "A" ? "B" : "A" },
      ],
    });
    const store = new Map([[OLD_KEY, old]]);
    const reads: string[] = [];
    const writes: string[] = [];
    const html = at("#/setlist", {
      getItem: (key) => (reads.push(key), store.get(key) ?? null),
      setItem: (key, value) => (writes.push(key), void store.set(key, value)),
      removeItem: (key) => (writes.push(key), void store.delete(key)),
    });

    // Nothing of it is shown: the page is what a phone with no saved record gets.
    expect(html).toBe(at("#/setlist", { getItem: () => null, setItem: () => {}, removeItem: () => {} }));
    // It is never read, written over or removed, and it is still what it was.
    expect(reads).not.toContain(OLD_KEY);
    expect(writes).toEqual([]);
    expect(store.get(OLD_KEY)).toBe(old);
  });
});
