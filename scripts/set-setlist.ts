/**
 * Sets the week's list from the jam leader's post.
 *
 *   npm run setlist -- --date 2026-12-27 --file post.txt
 *   pbpaste | npm run setlist -- --date 2026-12-27
 *
 * The date is the jam's and is required: this never guesses a day. The post is
 * read with the same reader the app once used for pasted lists
 * (`readPastedList`), so a "Title — Key" line is a song and everything else is
 * talk. It prints what it read, so the maintainer can check it against the
 * post, then writes content/setlist.json. A title the post gave a key to that
 * has no chart stops the run (`--allow-missing` writes the rest anyway), so a
 * list is never quietly short. A title with no key and no chart reads as talk
 * and cannot be reported: the printed list is the check for that.
 *
 * Exit 0: written. Exit 1: refused, nothing written. Exit 2: bad usage.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { Chart } from "../src/lib/charts/types";
import { buildJamList, checkJamList, isJamDate, jamLabel, refusal } from "../src/lib/jamList";

const MANIFEST = join(process.cwd(), "content", "charts", "index.json");
const TARGET = join(process.cwd(), "content", "setlist.json");
const USAGE = `Usage: npm run setlist -- --date YYYY-MM-DD [--file post.txt] [--allow-missing]

  --date           the jam's date (required)
  --file           the leader's post; without it the post is read from standard input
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

function readPost(file: string | undefined): string {
  if (file === undefined) {
    if (process.stdin.isTTY) return usage("Give the post with --file, or pipe it in.");
    return readFileSync(0, "utf8");
  }
  try {
    return readFileSync(file, "utf8");
  } catch {
    return usage(`Cannot read ${file}.`);
  }
}

function main(): void {
  const { date, file, "allow-missing": allowMissing = false } = parse();
  if (date === undefined || !isJamDate(date)) usage("--date is required, as a real day written YYYY-MM-DD.");
  const post = readPost(file);
  if (post.trim() === "") usage("The post is empty.");

  const charts = JSON.parse(readFileSync(MANIFEST, "utf8")) as Chart[];
  const built = buildJamList(post, date, charts);
  const titles = new Map(charts.map((c) => [c.slug, c.title]));

  console.log(jamLabel(date));
  built.list.songs.forEach((song, i) => console.log(`${i + 1}. ${titles.get(song.slug)} — ${song.key}`));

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

main();
