/**
 * Which letters a song files under, and how a song is found when it is called.
 * The letters come from the titles, so a new song needs nothing authored.
 */
import { findCharts } from "./charts";
import type { Chart } from "./charts/types";
import { squash, tuneSortKey } from "./text";

const ARTICLE = /^(a|the) /i;

/** A quote mark or bracket is not what a title is called by. */
const firstLetter = (text: string): string => /[a-z0-9]/i.exec(text)?.[0].toUpperCase() ?? "";

/**
 * The first letter as tunes file, plus the article's for an "A" or "The" title:
 * it should be found however it is said.
 */
export function songLetters(title: string): string[] {
  const letters = [firstLetter(tuneSortKey(title)), ARTICLE.test(title) ? firstLetter(title) : ""];
  return [...new Set(letters.filter(Boolean))].sort();
}

export function songbookLetters(charts: readonly Chart[]): string[] {
  return [...new Set(charts.flatMap((c) => songLetters(c.title)))].sort();
}

/** Alphabetical the way tunes file: a leading "A" or "The" is ignored. */
const inFilingOrder = (charts: readonly Chart[]): Chart[] =>
  [...charts].sort((a, b) => tuneSortKey(a.title).localeCompare(tuneSortKey(b.title)));

export function songsUnder(letter: string, charts: readonly Chart[]): Chart[] {
  return inFilingOrder(charts.filter((c) => songLetters(c.title).includes(letter)));
}

/** Words that name no song, left out so "the old home place" asks for "old home place". */
const FILLER = new Set(["the", "a", "an", "of", "in", "on", "and", "i", "am", "my", "me", "to", "is"]);

/** A shorter fragment ("he", "tn") sits inside too many titles to say which one was meant. */
const GUESS_MIN_LETTERS = 3;

/**
 * Find the song someone typed, however they said it. Three rules, each tried
 * only when the one before found nothing, so a query that works today answers
 * exactly as `findCharts` does:
 *
 * 1. the typed text, run together, is inside a title;
 * 2. every typed word that names something is inside one title, in any order;
 * 3. the title sharing the most letters with the typed words (ties kept), which
 *    is a guess, so `closest` is true and the screen says so.
 */
export function searchSongbook(
  query: string,
  charts: readonly Chart[],
): { songs: Chart[]; closest: boolean } {
  const none = { songs: [], closest: false };
  if (squash(query) === "") return none;

  const run = findCharts(query, charts);
  if (run.length > 0) return { songs: run, closest: false };

  const words = query
    .toLowerCase()
    .replace(/['’]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w !== "" && !FILLER.has(w));
  if (words.length === 0) return none;

  const titles = charts.map((chart) => ({ chart, flat: squash(chart.title) }));
  const holdingAll = titles.filter((t) => words.every((w) => t.flat.includes(w)));
  if (holdingAll.length > 0) return { songs: inFilingOrder(holdingAll.map((t) => t.chart)), closest: false };

  const guessable = words.filter((w) => w.length >= GUESS_MIN_LETTERS);
  const shared = titles.map(({ chart, flat }) => ({
    chart,
    letters: guessable.filter((w) => flat.includes(w)).reduce((sum, w) => sum + w.length, 0),
  }));
  const best = Math.max(0, ...shared.map((s) => s.letters));
  if (best === 0) return none;
  return {
    songs: inFilingOrder(shared.filter((s) => s.letters === best).map((s) => s.chart)),
    closest: true,
  };
}
