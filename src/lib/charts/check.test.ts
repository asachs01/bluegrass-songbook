import { describe, it, expect } from "vitest";
import { checkChart, duplicateTitles } from "./check";
import { ANGELINE } from "./fixtures";

describe("checkChart", () => {
  it("passes a good chart whose title is listed", () => {
    const result = checkChart(ANGELINE, ["Angeline the Baker"]);
    expect(result.ok).toBe(true);
  });

  it("fails a title that is not in the list", () => {
    const result = checkChart(ANGELINE, ["Some Other Song"]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems.join("\n")).toContain("not in content/titles.txt");
  });

  it("fails a bad numeral, naming where", () => {
    const bad = { ...ANGELINE, sections: [{ label: "A", bars: [["IX"]] }] };
    const result = checkChart(bad, ["Angeline the Baker"]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]).toContain("sections.0.bars.0.0");
  });

  it("fails a lyrics field as a schema problem", () => {
    const result = checkChart({ ...ANGELINE, lyrics: [] }, ["Angeline the Baker"]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]).toContain("schema");
  });
});

describe("duplicateTitles", () => {
  it("names a repeated title once", () => {
    expect(duplicateTitles(["A", "B", "A"])).toEqual(["A"]);
  });

  it("names each repeated title once, and nothing when all are distinct", () => {
    expect(duplicateTitles(["A", "B", "A", "A", "C", "B"])).toEqual(["A", "B"]);
    expect(duplicateTitles(["A", "B"])).toEqual([]);
  });
});
