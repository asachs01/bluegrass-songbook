/**
 * The week's list as it is kept in `content/setlist.json`: the date of the jam
 * it is for and the songs in order, each a chart's slug and a key. The
 * maintainer sets it from the leader's post (`npm run setlist`) and it ships
 * with the app, so the page never fetches it. Pure and zod-free, so the app and
 * the script can both import it.
 *
 * `checkJamList` is what CI asks of the file; it reports every problem, so a
 * hand-edited file is fixed in one go.
 */
import { readPastedList } from "./charts/pastedList";
import type { Chart } from "./charts/types";
import { KEYS, type Key } from "./pitch";

export type JamSong = { slug: string; key: Key };
/** `jam` is the jam's date as `YYYY-MM-DD`; it is `null` only while there is no list. */
export type JamList = { jam: string | null; songs: JamSong[] };

const KEY_SET: ReadonlySet<string> = new Set(KEYS);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** A real calendar day written `YYYY-MM-DD`. Checked through UTC, so no time zone can move it. */
export function isJamDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** "Jam of Dec 27". A value that is not a date reads back as it is: the screen never throws. */
export function jamLabel(jam: string): string {
  if (!isJamDate(jam)) return `Jam of ${jam}`;
  return `Jam of ${MONTHS[Number(jam.slice(5, 7)) - 1]} ${Number(jam.slice(8, 10))}`;
}

/** A jam further ahead than this is almost always a typo, not a plan. */
export const FAR_AHEAD_DAYS = 60;

/** Whole days from one real day to another, counted through UTC so a change of clocks cannot add or drop one. */
function daysBetween(from: string, to: string): number {
  const at = (day: string) => Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)));
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/**
 * One line for the maintainer when the jam's date is in the past or more than
 * `FAR_AHEAD_DAYS` ahead, else `null`. It is a warning, never a refusal: the date
 * is the jam's, and only the maintainer knows it. Both days are `YYYY-MM-DD`;
 * anything else says nothing, because `isJamDate` is the check that refuses.
 */
export function dateWarning(jam: string, today: string): string | null {
  if (!isJamDate(jam) || !isJamDate(today)) return null;
  const days = daysBetween(today, jam);
  const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
  if (days < 0) return `${jam} is ${plural(-days)} ago. Check it is the jam's date.`;
  if (days > FAR_AHEAD_DAYS) return `${jam} is ${plural(days)} ahead. Check it is the jam's date.`;
  return null;
}

/** What makes a list this list: its date, and its songs, keys and order. */
export function listId(list: JamList): string {
  return `${list.jam ?? ""}|${list.songs.map((s) => `${s.slug}:${s.key}`).join(",")}`;
}

export function checkJamList(
  raw: unknown,
  knownSlugs: ReadonlySet<string>,
): { ok: true; list: JamList } | { ok: false; problems: string[] } {
  if (!isRecord(raw) || !("jam" in raw) || !Array.isArray(raw.songs)) {
    return { ok: false, problems: ["The file must be an object with a jam date (or null) and a songs list."] };
  }
  const { jam, songs } = raw;
  const problems: string[] = [];
  if (jam !== null && (typeof jam !== "string" || !isJamDate(jam))) {
    problems.push(`The jam date ${JSON.stringify(jam)} is not a real day written YYYY-MM-DD.`);
  }
  if (jam === null && songs.length > 0) problems.push("A list with songs needs the date of its jam.");

  const seen = new Set<string>();
  const valid: JamSong[] = [];
  songs.forEach((item: unknown, i) => {
    if (!isRecord(item) || typeof item.slug !== "string" || typeof item.key !== "string") {
      problems.push(`Song ${i + 1} must be { "slug": ..., "key": ... }.`);
      return;
    }
    const { slug, key } = item;
    if (!knownSlugs.has(slug)) problems.push(`"${slug}" is not a chart in the app.`);
    if (!KEY_SET.has(key)) problems.push(`"${slug}" has "${key}" for a key, which is not one of the twelve keys.`);
    if (seen.has(slug)) problems.push(`"${slug}" is in the list twice.`);
    seen.add(slug);
    valid.push({ slug, key: key as Key });
  });

  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, list: { jam: jam as string | null, songs: valid } };
}

export type BuiltJamList = {
  list: JamList;
  /** Titles the post gave a key to that the app has no chart for. */
  missing: string[];
  /** Slugs of songs the post gave no key, which took their chart's own. */
  assumed: string[];
  /** Titles of songs the post listed more than once; only the first listing counts. */
  repeated: string[];
  /** Lines that were neither a song nor a missing title, as the post wrote them. */
  talk: string[];
};

/**
 * The list a post makes, read the way the app once read a pasted post. A song
 * the post gave no key takes its chart's own. `missing` names the titles the
 * post gave a key to that the app has no chart for; a title with neither a key
 * nor a chart reads as talk. That also means a real song written in an odd
 * shape ("Title (D)") reads as talk, so the lines read as talk are returned
 * too, for the maintainer to check against the post.
 */
export function buildJamList(post: string, jam: string, charts: readonly Chart[]): BuiltJamList {
  const { songs, missing } = readPastedList(post, charts);

  // Each line is read alone, the way the whole post is: lines never depend on each other.
  const seen = new Set<string>();
  const repeated = new Set<string>();
  const talk: string[] = [];
  for (const line of post.split("\n").map((l) => l.trim()).filter((l) => l !== "")) {
    const read = readPastedList(line, charts);
    const song = read.songs[0];
    if (song) {
      if (seen.has(song.chart.slug)) repeated.add(song.chart.title);
      seen.add(song.chart.slug);
    } else if (read.missing.length === 0) {
      talk.push(line);
    }
  }

  return {
    list: { jam, songs: songs.map(({ chart, key }) => ({ slug: chart.slug, key: key ?? chart.defaultKey })) },
    missing,
    assumed: songs.filter(({ key }) => key === undefined).map(({ chart }) => chart.slug),
    repeated: [...repeated],
    talk,
  };
}

/** Why nothing should be written, or `null` when the list is fit to write. */
export function refusal(built: BuiltJamList, allowMissing: boolean): string | null {
  if (built.missing.length > 0 && !allowMissing) {
    return `Not in the app yet: ${built.missing.join("; ")}. Add the chart, or run again with --allow-missing to leave them out.`;
  }
  if (built.list.songs.length === 0) return "No songs found in that text.";
  return null;
}
