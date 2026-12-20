/**
 * The shipped chord charts and what the setlist asks of them. The manifest is
 * read by cast: `validate:charts` checked it, and parsing here would ship Zod.
 */
import chartsManifest from "../../content/charts/index.json";
import { squash, tuneSortKey } from "./text";
import type { Chart } from "./charts/types";

/** The only place the chart id prefix is spelled. */
export function chartId(slug: string): string {
  return `chart:${slug}`;
}

export const CHARTS: Chart[] = chartsManifest as unknown as Chart[];

const BY_SLUG = new Map(CHARTS.map((c) => [c.slug, c]));

export function chartBySlug(slug: string): Chart | undefined {
  return BY_SLUG.get(slug);
}

export function chartById(id: string): Chart | undefined {
  return id.startsWith("chart:") ? BY_SLUG.get(id.slice("chart:".length)) : undefined;
}

/**
 * Where a song sits in the setlist: the slugs either side and its zero-based
 * position. A song not in the list has none of it. A side whose chart cannot be
 * found is left out, not guessed at (`resolve` is injectable for the tests).
 */
export function songNeighbours(
  entries: readonly { id: string }[],
  slug: string,
  resolve: (id: string) => Chart | undefined = chartById,
): { prevSlug?: string; nextSlug?: string; position?: { index: number; total: number } } {
  const index = entries.findIndex((e) => e.id === chartId(slug));
  if (index === -1) return {};
  const prev = index > 0 ? resolve(entries[index - 1].id) : undefined;
  const next = index < entries.length - 1 ? resolve(entries[index + 1].id) : undefined;
  return {
    ...(prev && { prevSlug: prev.slug }),
    ...(next && { nextSlug: next.slug }),
    position: { index, total: entries.length },
  };
}

/** The charts whose title contains the query, alphabetical the way tunes file (a leading "A"/"The" ignored). */
export function findCharts(query: string, charts: readonly Chart[]): Chart[] {
  const wanted = squash(query);
  return charts
    .filter((c) => squash(c.title).includes(wanted))
    .sort((a, b) => tuneSortKey(a.title).localeCompare(tuneSortKey(b.title)));
}
