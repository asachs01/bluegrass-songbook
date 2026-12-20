import { ChartSchema } from "./chartSchema";
import type { ChartFile } from "./types";

export type CheckResult = { ok: true; chart: ChartFile } | { ok: false; problems: string[] };

/**
 * Everything the checker verifies about one chart, pure so it is testable
 * without the filesystem: the schema (whose strictness keeps lyrics and melody
 * out), and the title against `content/titles.txt` (a chart for a song outside
 * the list cannot ship).
 */
export function checkChart(raw: unknown, listedTitles: string[]): CheckResult {
  const parsed = ChartSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      problems: parsed.error.issues.map((i) => `schema ${i.path.join(".")}: ${i.message}`),
    };
  }
  const chart: ChartFile = parsed.data;
  if (!listedTitles.includes(chart.title)) {
    return { ok: false, problems: [`"${chart.title}" is not in content/titles.txt`] };
  }
  return { ok: true, chart };
}

/**
 * Titles that appear more than once, each named once. A song is found and
 * opened by its title, so two charts sharing one could not be told apart.
 */
export function duplicateTitles(titles: readonly string[]): string[] {
  const seen = new Set<string>();
  const dupes = new Set<string>();
  for (const t of titles) (seen.has(t) ? dupes : seen).add(t);
  return [...dupes];
}
