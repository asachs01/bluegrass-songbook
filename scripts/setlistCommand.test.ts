import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, it, expect } from "vitest";

// `npm run setlist` run for real, the way the maintainer runs it. The pure parts
// (the reader of the post, the date check) are tested on their own; these show
// they are joined up, and that a post that is late or empty on a pipe ends in a
// plain message and not a stack trace. It runs in a scratch folder with its own
// copy of the chart manifest, because the script reads and writes `content/`
// under the folder it is run from, and a test must never touch the real list.
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const TSX = join(ROOT, "node_modules", "tsx", "dist", "cli.mjs");
const SCRIPT = join(ROOT, "scripts", "set-setlist.ts");
const MANIFEST = join(ROOT, "content", "charts", "index.json");

const scratch: string[] = [];
afterAll(() => scratch.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function workFolder(): string {
  const dir = mkdtempSync(join(tmpdir(), "setlist-command-"));
  scratch.push(dir);
  mkdirSync(join(dir, "content", "charts"), { recursive: true });
  cpSync(MANIFEST, join(dir, "content", "charts", "index.json"));
  return dir;
}

/** Runs the script in `cwd`, giving it `post` on standard input after `lateMs`, so the pipe is empty and open when it first reads. */
function run(args: string[], cwd: string, post: string, lateMs: number) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [TSX, SCRIPT, ...args], { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout, stderr }));
    setTimeout(() => child.stdin.end(post), lateMs);
  });
}

describe("npm run setlist, from a pipe", () => {
  // Late enough that the script has started and is waiting on an empty pipe.
  const LATE = 1500;

  it.concurrent("says the post is empty, and exits 2, when nothing is piped in", { timeout: 30_000 }, async () => {
    const { code, stderr } = await run(["--date", "2026-12-27"], workFolder(), "", LATE);
    expect(stderr).toContain("The post is empty.");
    expect(stderr).toContain("Usage:");
    expect(stderr).not.toContain("EAGAIN");
    expect(code).toBe(2);
  });

  it.concurrent("reads a post that arrives late, warns about a date in the past, and still writes the list", { timeout: 30_000 }, async () => {
    const dir = workFolder();
    const chart = (JSON.parse(readFileSync(MANIFEST, "utf8")) as { slug: string; title: string; defaultKey: string }[])[0];
    const { code, stdout, stderr } = await run(["--date", "2020-01-01"], dir, `${chart.title} — ${chart.defaultKey}\n`, LATE);
    expect(stderr).toBe("");
    expect(stdout).toMatch(/^Warning: 2020-01-01 is \d+ days ago\. Check it is the jam's date\.$/m);
    expect(code).toBe(0);
    expect(JSON.parse(readFileSync(join(dir, "content", "setlist.json"), "utf8"))).toEqual({
      jam: "2020-01-01",
      songs: [{ slug: chart.slug, key: chart.defaultKey }],
    });
  });
});
