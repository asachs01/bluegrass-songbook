import { describe, it, expect } from "vitest";
import { formatRoute, parseRoute } from "./route";

describe("parseRoute", () => {
  it("parses the setlist list and a song", () => {
    expect(parseRoute("#/setlist")).toEqual({ kind: "setlist" });
    expect(parseRoute("#/setlist/")).toEqual({ kind: "setlist" });
    expect(parseRoute("#/setlist/angeline-the-baker")).toEqual({
      kind: "setlist", slug: "angeline-the-baker",
    });
  });

  it("parses the songbook and a song in it", () => {
    expect(parseRoute("#/songbook")).toEqual({ kind: "songbook" });
    expect(parseRoute("#/songbook/")).toEqual({ kind: "songbook" });
    expect(parseRoute("#/songbook/old-home-place")).toEqual({
      kind: "songbook", slug: "old-home-place",
    });
  });

  // A song slug is user-editable text. A malformed escape is not a reason to
  // lose the page: the list is the useful fallback, and nothing throws.
  it("survives a malformed escape in a slug", () => {
    expect(parseRoute("#/setlist/%")).toEqual({ kind: "setlist" });
    expect(parseRoute("#/songbook/%")).toEqual({ kind: "songbook" });
  });

  it("does not claim a longer word as the setlist or the songbook", () => {
    expect(parseRoute("#/setlistfoo")).toEqual({ kind: "songbook" });
    expect(parseRoute("#/songbookfoo")).toEqual({ kind: "songbook" });
  });

  // A stale bookmark or a typo is an ordinary event: it opens the Songbook.
  it("any other address opens the songbook", () => {
    for (const hash of ["", "#", "#/", "#/other/thing%3Ax", "#/x/y", "#not-a-path", "#/nonsense/x"]) {
      expect(parseRoute(hash), JSON.stringify(hash)).toEqual({ kind: "songbook" });
    }
  });

  it("parses a slug that names no song, for the page to resolve", () => {
    expect(parseRoute("#/songbook/not-a-song")).toEqual({ kind: "songbook", slug: "not-a-song" });
  });
});

describe("formatRoute", () => {
  it("round-trips the setlist and songbook routes", () => {
    for (const hash of ["#/setlist", "#/setlist/angeline-the-baker", "#/songbook", "#/songbook/old-home-place"]) {
      expect(formatRoute(parseRoute(hash))).toBe(hash);
    }
  });

  it("encodes a slug that needs it", () => {
    expect(formatRoute({ kind: "songbook", slug: "a b" })).toBe("#/songbook/a%20b");
    expect(parseRoute("#/songbook/a%20b")).toEqual({ kind: "songbook", slug: "a b" });
  });
});
