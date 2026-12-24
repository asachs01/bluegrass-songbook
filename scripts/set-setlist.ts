/**
 * Sets the week's list from the jam leader's post.
 *
 *   pbpaste | npm run setlist -- --date 2026-12-27
 *   npm run setlist -- --date 2026-12-27 --file <a path outside the repository>
 *
 * The date is the jam's and is required: this never guesses a day. The post is
 * read with the same reader the app once used for pasted lists
 * (`readPastedList`), so a "Title — Key" line is a song and everything else is
 * talk. It prints what it read, so the maintainer can check it against the
 * post, then writes content/setlist.json. It marks a key the post never gave,
 * names a song listed twice, and lists every line it read as talk (a real song
 * written in an odd shape reads as talk, and this is where it shows). A title
 * the post gave a key to that has no chart stops the run (`--allow-missing`
 * writes the rest anyway), so a list is never quietly short. A date in the past
 * or more than 60 days ahead is warned about, not refused.
 *
 * Exit 0: written. Exit 1: refused, nothing written. Exit 2: bad usage.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { Chart } from "../src/lib/charts/types";
import { chartKeyLabel } from "../src/lib/charts/inKey";
import { buildJamList, checkJamList, dateWarning, isJamDate, jamLabel, refusal } from "../src/lib/jamList";
import { readAll } from "./readStream.ts";

const MANIFEST = join(process.cwd(), "content", "charts", "index.json");
const TARGET = join(process.cwd(), "content", "setlist.json");
const USAGE = `Usage: pbpaste | npm run setlist -- --date YYYY-MM-DD [--allow-missing]
       npm run setlist -- --date YYYY-MM-DD --file <path> [--allow-missing]

  --date           the jam's date (required)
  --file           the leader's post, kept outside the repository; without it the post is read from standard input
  --allow-missing  write the list even if the post names a song the app has no chart for`;

function usage(message: string): never {
  console.error(`${message}\n\n${USAGE}`);
  process.exit(2);
}

function parse(): { date?: string; file?: string; "allow-missing"?: boolean } {
  try {
    return parseArgs({
      options: {
        date: { type: "string" },
        file: { type: "string" },
        "allow-missing": { type: "boolean" },
      },
      strict: true,
    }).values;
  } catch (error) {
    return usage(error instanceof Error ? error.message : String(error));
  }
}

/** The maintainer's own day, as `YYYY-MM-DD`: the jam is a day on their calendar, not in UTC. */
function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

async function readPost(file: string | undefined): Promise<string> {
  if (file === undefined) {
    if (process.stdin.isTTY) return usage("Give the post with --file, or pipe it in.");
    return readAll(process.stdin);
  }
  try {
    return readFileSync(file, "utf8");
  } catch {
    return usage(`Cannot read ${file}.`);
  }
}

async function main(): Promise<void> {
  const { date, file, "allow-missing": allowMissing = false } = parse();
  if (date === undefined || !isJamDate(date)) usage("--date is required, as a real day written YYYY-MM-DD.");
  const post = await readPost(file);
  if (post.trim() === "") usage("The post is empty.");

  const charts = JSON.parse(readFileSync(MANIFEST, "utf8")) as Chart[];
  const built = buildJamList(post, date, charts);
  const bySlug = new Map(charts.map((c) => [c.slug, c]));
  const assumed = new Set(built.assumed);

  // The key is shown as the app shows it ("Am" for a minor-mode song), and a key the post
  // never gave is marked, so nothing in this list looks more certain than it is.
  console.log(`${jamLabel(date)} (${date})`);
  // A date in the past or far ahead is almost always a typo. It is said, not refused: the date is the jam's.
  const dateNote = dateWarning(date, today());
  if (dateNote !== null) console.log(`Warning: ${dateNote}`);
  built.list.songs.forEach((song, i) => {
    const chart = bySlug.get(song.slug);
    const key = chart ? chartKeyLabel(chart, song.key) : song.key;
    const note = assumed.has(song.slug) ? " (the chart's key; the post gave none)" : "";
    console.log(`${i + 1}. ${chart?.title ?? song.slug} — ${key}${note}`);
  });
  if (built.repeated.length > 0) {
    console.log(`\nListed twice, kept once (the first listing counts): ${built.repeated.join("; ")}`);
  }
  if (built.talk.length > 0) {
    console.log("\nRead as talk, not as songs. Check that none of these is a song:");
    for (const line of built.talk) console.log(`  ${line.length > 80 ? `${line.slice(0, 79)}…` : line}`);
  }

  const why = refusal(built, allowMissing);
  if (why !== null) {
    console.error(`\nNothing written. ${why}`);
    process.exit(1);
  }
  if (built.missing.length > 0) console.log(`Left out, not in the app yet: ${built.missing.join("; ")}`);

  const checked = checkJamList(built.list, new Set(charts.map((c) => c.slug)));
  if (!checked.ok) {
    console.error(`\nNothing written. The list failed its own check:\n${checked.problems.join("\n")}`);
    process.exit(1);
  }
  writeFileSync(TARGET, JSON.stringify(checked.list, null, 2) + "\n");
  console.log("\nWritten: content/setlist.json");
}

await main();
