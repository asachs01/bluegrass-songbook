import { describe, expect, it } from "vitest";
import { shouldResetScroll } from "./scrollReset";

describe("shouldResetScroll", () => {
  it("does not reset on the first render", () => {
    expect(shouldResetScroll(undefined, { kind: "songbook" })).toBe(false);
  });

  it("resets when the route kind changes, and not on an identical route", () => {
    expect(shouldResetScroll({ kind: "songbook" }, { kind: "setlist" })).toBe(true);
    expect(shouldResetScroll({ kind: "setlist", slug: "a" }, { kind: "songbook", slug: "a" })).toBe(true);
    expect(shouldResetScroll({ kind: "songbook" }, { kind: "songbook" })).toBe(false);
    expect(shouldResetScroll({ kind: "setlist" }, { kind: "setlist" })).toBe(false);
  });

  it("treats a new setlist song as a new page", () => {
    expect(
      shouldResetScroll({ kind: "setlist", slug: "a" }, { kind: "setlist", slug: "b" }),
    ).toBe(true);
    expect(
      shouldResetScroll({ kind: "setlist", slug: "a" }, { kind: "setlist", slug: "a" }),
    ).toBe(false);
    expect(shouldResetScroll({ kind: "setlist" }, { kind: "setlist", slug: "a" })).toBe(true);
  });

  it("treats a new songbook song, and the way back, as a new page", () => {
    expect(
      shouldResetScroll({ kind: "songbook", slug: "a" }, { kind: "songbook", slug: "b" }),
    ).toBe(true);
    expect(shouldResetScroll({ kind: "songbook", slug: "a" }, { kind: "songbook" })).toBe(true);
    expect(shouldResetScroll({ kind: "songbook" }, { kind: "songbook" })).toBe(false);
  });
});
