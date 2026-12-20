import { describe, it, expect } from "vitest";
import { degreeTone } from "./chord";

describe("degreeTone", () => {
  it.each([
    [["I", "i", "I7"], "1"],
    [["IV", "iv", "IV7"], "4"],
    [["V", "v", "V7"], "5"],
    [["ii", "II7", "III7", "vi", "bIII", "bVII"], "other"],
  ] as const)("%j take tone %s", (numerals, tone) => {
    for (const numeral of numerals) expect(degreeTone(numeral), numeral).toBe(tone);
  });
});
