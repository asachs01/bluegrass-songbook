/**
 * Checks the song chord charts and rebuilds their manifest.
 *
 *   npm run validate:charts
 *
 * Every file in content/charts/ goes through `checkChart`: the schema (whose
 * strictness keeps lyrics and melody out) and the title against
 * content/titles.txt, one title per line. Each chart prints as a grid in its
 * own default key, so it can be held next to the songbook page. The manifest
 * is written only when everything passes, so a failed run keeps the last good
 * one. Two charts with one title fail the run.
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { checkChart, duplicateTitles } from "../src/lib/charts/check";
import { chartInKey } from "../src/lib/charts/inKey";
import type { Chart, ChartFile } from "../src/lib/charts/types";

const CHARTS = join(process.cwd(), "content", "charts");
const TITLES = join(process.cwd(), "content", "titles.txt");
const MANIFEST = "index.json";
const PER_ROW = 4;

function jsonFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== MANIFEST)
    .sort();
}

/** Four bars a row; a split bar is "D/G". */
function renderGrid(chart: ChartFile): string {
  const lines: string[] = [];
  for (const section of chartInKey(chart, chart.defaultKey)) {
    lines.push(`  ${section.label}`);
    for (let i = 0; i < section.bars.length; i += PER_ROW) {
      const row = section.bars.slice(i, i + PER_ROW).map((bar) => bar.join("/").padEnd(8));
      lines.push(`    | ${row.join("| ")}|`);
    }
  }
  return lines.join("\n");
}

function main(): void {
  const listed = readFileSync(TITLES, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
  const valid: Chart[] = [];
  let failed = 0;

  for (const file of jsonFiles(CHARTS)) {
    const raw: unknown = JSON.parse(readFileSync(join(CHARTS, file), "utf8"));
    const result = checkChart(raw, listed);
    if (!result.ok) {
      failed++;
      console.log(`\n✗ ${file}`);
      for (const problem of result.problems) console.log(`    ${problem}`);
      continue;
    }
    valid.push({ ...result.chart, slug: file.replace(/\.json$/, "") });
    console.log(`\n✓ ${result.chart.title} · key of ${result.chart.defaultKey}`);
    console.log(renderGrid(result.chart));
  }

  for (const title of duplicateTitles(valid.map((c) => c.title))) {
    failed++;
    console.log(`\n✗ "${title}" is the title of more than one chart`);
  }

  if (failed > 0) {
    console.log(`\n${valid.length} valid, ${failed} failed.\nManifest NOT written: the last good manifest is kept.`);
    process.exit(1);
  }

  writeFileSync(join(CHARTS, MANIFEST), JSON.stringify(valid, null, 2) + "\n");
  console.log(`\n${valid.length} valid, 0 failed.\nManifest written: content/charts/${MANIFEST}`);
}

main();
