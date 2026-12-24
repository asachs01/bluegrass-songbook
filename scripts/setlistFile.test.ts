import { describe, it, expect } from "vitest";
import { checkJamList } from "../src/lib/jamList.ts";
import { read } from "./processFiles.ts";

// The app reads content/setlist.json by cast, as it does the chart manifest, so
// this is the check a hand-edited or script-written list must pass before it can merge.
describe("content/setlist.json", () => {
  const slugs = (): Set<string> =>
    new Set((JSON.parse(read("content/charts/index.json")) as { slug: string }[]).map((c) => c.slug));

  it("is a valid list of songs the app has", () => {
    const result = checkJamList(JSON.parse(read("content/setlist.json")), slugs());
    expect(result.ok ? [] : result.problems).toEqual([]);
  });

  // A guard over an empty set of slugs would fail every list, or pass one by accident.
  it("is checked against the whole chart manifest", () => {
    expect(slugs().size).toBeGreaterThan(40);
  });
});
