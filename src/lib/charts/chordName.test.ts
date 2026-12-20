import { describe, it, expect } from "vitest";
import { chordName } from "./chordName";

describe("chordName", () => {
  it("names I, IV, V and vi in G", () => {
    expect(["I", "IV", "V", "vi"].map((n) => chordName("G", n))).toEqual(["G", "C", "D", "Em"]);
  });
  it("names the flat seven in G as F", () => {
    expect(chordName("G", "bVII")).toBe("F");
  });
  it("names I and V in D", () => {
    expect([chordName("D", "I"), chordName("D", "V")]).toEqual(["D", "A"]);
  });
});
