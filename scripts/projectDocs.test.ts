import { posix } from "node:path";
import { describe, it, expect } from "vitest";
import { allDocs, exists, filesIn, mentions, publicDocs, read, relativeLinks } from "./processFiles.ts";

// Guards for the documents under docs/ (the project's evidence layer). They fail
// CI if a page is renamed and a link breaks, if a personal detail reaches a
// public file, or if a required page goes missing. The files these tests read
// are listed by scripts/processFiles.ts, which has its own tests, so an empty
// list cannot make a guard pass for the wrong reason.

// Later tasks add their pages to this list.
const requiredDocs = [
  "docs/charter.md",
  "docs/risks.md",
  "docs/suppliers.md",
  "docs/roadmap.md",
  "docs/case-study.md",
  "docs/README.md",
];

const lineCount = (text: string): number => text.replace(/\n$/, "").split("\n").length;

describe("required documents", () => {
  it.each(requiredDocs)("%s exists and is under a page", (path) => {
    expect(exists(path), `${path} is missing`).toBe(true);
    expect(lineCount(read(path)), `${path} is longer than 90 lines`).toBeLessThanOrEqual(90);
  });
});

describe("links and personal details in public files", () => {
  it("resolves every relative link in the public docs", () => {
    const docs = publicDocs();
    expect(docs.length).toBeGreaterThanOrEqual(5);
    const broken: string[] = [];
    for (const doc of docs) {
      for (const target of relativeLinks(read(doc))) {
        const resolved = posix.normalize(posix.join(posix.dirname(doc), decodeURIComponent(target))).replace(/\/$/, "");
        // A link that climbs out of the repository points nowhere either.
        if (resolved.startsWith("..") || !exists(resolved)) broken.push(`${doc} -> ${target}`);
      }
    }
    expect(broken, `links that point nowhere:\n${broken.join("\n")}`).toEqual([]);
  });

  // The one address that may appear is the commit trailer's. GitHub notifies
  // whoever owns an @name, so a stray @name is as much a leak as an address.
  it("holds no email address in any public file", () => {
    const files = allDocs();
    expect(files.length).toBeGreaterThanOrEqual(10);
    const found: string[] = [];
    for (const file of files) {
      for (const match of read(file).matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) {
        if (match[0] !== "noreply@anthropic.com") found.push(`${file}: ${match[0]}`);
      }
    }
    expect(found, `email addresses found:\n${found.join("\n")}`).toEqual([]);
  });

  it("names nobody with an @mention", () => {
    const found: string[] = [];
    // @names matter where GitHub renders Markdown (a .json or .js file is not text anyone is notified from).
    for (const file of allDocs().filter((f) => /\.(md|yml)$/.test(f))) {
      // Dependabot's ignore list must quote npm package names such as "@types/node". They are
      // names, not people, so only in that one file are quoted scoped names set aside.
      const text = file === ".github/dependabot.yml" ? read(file).replace(/"@[\w-]+\/[\w.-]+"/g, '""') : read(file);
      for (const name of mentions(text)) found.push(`${file}: ${name}`);
    }
    expect(found, `@mentions found:\n${found.join("\n")}`).toEqual([]);
  });
});

describe("charter", () => {
  const charter = (): string => read("docs/charter.md");

  it("has its sections, in order", () => {
    const headings = ["## Why", "## Goals", "## Guardrails", "## Success measures", "## Roles", "## Running costs"];
    const positions = headings.map((heading) => charter().indexOf(`\n${heading}\n`));
    expect(positions.every((p) => p >= 0), `a charter heading is missing: ${positions.join(",")}`).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it("names the jam leader and says the work is AI-assisted", () => {
    expect(charter()).toContain("jam leader");
    expect(charter()).toContain("AI");
  });
});

describe("decision records", () => {
  const records = filesIn("docs/decisions", ".md");
  const name = (path: string): string => path.slice(path.lastIndexOf("/") + 1);

  it("holds at least the first eleven, named NNNN-slug.md and numbered with no gap from 0001", () => {
    expect(records.length).toBeGreaterThanOrEqual(11);
    expect(records.map(name).every((n) => /^\d{4}-[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(n))).toBe(true);
    expect(records.map((path) => Number(name(path).slice(0, 4)))).toEqual(records.map((_, i) => i + 1));
  });

  it.each(records)("%s has its status, date, carrier and four sections, in a page", (path) => {
    const text = read(path);
    expect(text.split("\n")[0], "the title must start with the file's number").toMatch(
      new RegExp(`^# ${name(path).slice(0, 4)} \\S`),
    );
    expect(text).toMatch(/^Status: (Proposed|Accepted|Superseded)$/m);
    expect(text).toMatch(/^Date recorded: \d{4}-\d{2}-\d{2}$/m);
    expect(text).toMatch(/^Carried by: \S/m);
    const at = ["## Context", "## Decision", "## Consequences", "## Revisit when"].map((h) => text.indexOf(`\n${h}\n`));
    expect(at.every((p) => p >= 0), `a section is missing: ${at.join(",")}`).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(lineCount(text)).toBeLessThanOrEqual(90);
  });
});

// The text of a `## Heading` section, up to the next `## ` heading.
const section = (text: string, heading: string): string => {
  const start = text.indexOf(`\n## ${heading}\n`);
  if (start < 0) return "";
  const rest = text.slice(start + heading.length + 5);
  const end = rest.search(/^## /m);
  return end < 0 ? rest : rest.slice(0, end);
};

describe("risk register", () => {
  const lines = (): string[] => read("docs/risks.md").split("\n");
  const header = "| Risk | Likelihood | Impact | Mitigation | Owner | Status |";
  const rows = (): string[][] => {
    const all = lines();
    const at = all.indexOf(header);
    if (at < 0) return [];
    return all
      .slice(at + 2)
      .filter((line) => line.startsWith("|"))
      .map((line) => line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()));
  };

  it("has the register table, with its columns in order", () => {
    expect(lines()).toContain(header);
  });

  it("holds at least nine risks, each with every cell filled", () => {
    expect(rows().length).toBeGreaterThanOrEqual(9);
    for (const row of rows()) {
      expect(row, `a row has the wrong number of cells: ${row.join(" | ")}`).toHaveLength(6);
      expect(row.every((cell) => cell !== ""), `an empty cell in: ${row[0]}`).toBe(true);
    }
  });

  it("rates likelihood and impact Low, Medium or High and gives each risk a status", () => {
    for (const [risk, likelihood, impact, , , status] of rows()) {
      expect(["Low", "Medium", "High"], `likelihood of: ${risk}`).toContain(likelihood);
      expect(["Low", "Medium", "High"], `impact of: ${risk}`).toContain(impact);
      expect(["Open", "Mitigated", "Accepted"], `status of: ${risk}`).toContain(status);
    }
  });
});

describe("suppliers", () => {
  const text = (): string => read("docs/suppliers.md");

  it.each(["GitHub", "Vercel", "Domain registrar"])("%s says what it does, what happens without it, how to move and what it costs", (name) => {
    const body = section(text(), name);
    expect(body, `no "## ${name}" section`).not.toBe("");
    for (const label of ["What it does:", "If it goes away:", "How to move:", "Cost:"]) {
      expect(body, `${name} lacks "${label}"`).toMatch(new RegExp(`^${label} \\S`, "m"));
    }
  });

  // The owner keeps hosting and domain costs personal: say so, never a figure.
  it("states no cost figure for any supplier, or for the project", () => {
    const costLines = text().split("\n").filter((line) => line.startsWith("Cost:"));
    expect(costLines.length).toBe(3);
    for (const line of costLines) expect(line, "a cost line must hold no figure").not.toMatch(/[$£€\d]/);
    expect(section(read("docs/charter.md"), "Running costs")).not.toMatch(/[$£€\d]/);
  });
});

describe("roadmap, notes and case study", () => {
  it("has Now, Next and Later in order, and promises no dates", () => {
    const text = read("docs/roadmap.md");
    const at = ["## Now", "## Next", "## Later"].map((h) => text.indexOf(`\n${h}\n`));
    expect(at.every((p) => p >= 0), `a roadmap heading is missing: ${at.join(",")}`).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(text, "a roadmap of outcomes carries no dates").not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it("keeps dated working notes, each named YYYY-MM-DD-slug.md", () => {
    const notes = filesIn("docs/notes", ".md");
    expect(notes.length).toBeGreaterThanOrEqual(1);
    for (const note of notes) expect(note, "a note is named for its date").toMatch(/\/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/);
  });

  it("says the case study is still to be written", () => {
    expect(read("docs/case-study.md")).toContain("to be written after the first release");
  });
});

describe("release records", () => {
  const records = filesIn("docs/releases", ".md");

  it("holds at least one, named for its tag as YYYY.MM.DD.md or YYYY.MM.DD.n.md", () => {
    expect(records.length).toBeGreaterThanOrEqual(1);
    for (const record of records) expect(record).toMatch(/\/\d{4}\.\d{2}\.\d{2}(\.\d+)?\.md$/);
  });

  it.each(records)("%s has a snapshot and a retro, every line filled", (path) => {
    const text = read(path);
    const snapshot = section(text, "Snapshot");
    const retro = section(text, "Retro");
    for (const label of ["Lead time:", "Merge to live:", "Releases to date:", "CI pass rate:", "Open risks:"]) {
      expect(snapshot, `the snapshot lacks "${label}"`).toMatch(new RegExp(`^${label} \\S`, "m"));
    }
    for (const label of ["Shipped:", "Went well:", "Did not:", "Change:", "Measure:"]) {
      expect(retro, `the retro lacks "${label}"`).toMatch(new RegExp(`^${label} \\S`, "m"));
    }
  });

  // The checklist's last step: the record is linked from its GitHub Release, and links back to it.
  it.each(records)("%s links to the GitHub Release for its tag", (path) => {
    const tag = path.replace(/^.*\//, "").replace(/\.md$/, "");
    expect(read(path)).toContain(`https://github.com/pmconnolly80/bluegrass-songbook/releases/tag/${tag}`);
  });

  it("marks the baseline record as reconstructed, not recorded at the time", () => {
    expect(read("docs/releases/2026.12.20.md")).toContain("reconstructed");
  });
});

// The seed backlog is staged here, reviewed once, and only then turned into issues
// (so public issue text is checked like everything else). The 90-line cap does not
// apply to this file; every other guard in this file still does.
describe("seed backlog", () => {
  const titles = [
    "Review Dependabot's major-version bump of `@types/node`",
    "Replace the stock favicon (the maintainer chooses)",
    "Make disabled Prev and Next buttons look disabled",
    "Keep the browser bar light in light mode",
    "Remember the key picked from the Songbook",
    "Keep open tabs in sync on the setlist and capo choice",
    "Bring accent backgrounds into the contrast check",
    "Stop a lowercase word after a hyphen being read as a key",
    "Make pasting a very long run of spaces fast",
    "Add a home-screen icon and web app manifest",
    "Add `npm run new-chart` for the three-step chart intake",
  ];
  const path = "docs/notes/2026-12-20-seed-backlog.md";
  const labelNames = (): string[] => (JSON.parse(read(".github/labels.json")) as { name: string }[]).map((l) => l.name);

  const items = (): { number: number; title: string; body: string }[] => {
    const parts = read(path).split(/^## (?=\d+\. )/m).slice(1);
    return parts.map((part) => {
      const [heading = "", ...rest] = part.split("\n");
      const m = /^(\d+)\. (.*)$/.exec(heading);
      return { number: Number(m?.[1]), title: m?.[2] ?? "", body: rest.join("\n") };
    });
  };
  const field = (body: string, label: string): string => new RegExp(`^${label}: (\\S.*)$`, "m").exec(body)?.[1] ?? "";

  it("holds exactly the eleven agreed items, numbered in order", () => {
    expect(items().map((i) => i.title)).toEqual(titles);
    expect(items().map((i) => i.number)).toEqual(titles.map((_, i) => i + 1));
  });

  it("keeps every title within 70 characters", () => {
    for (const item of items()) expect(item.title.length, item.title).toBeLessThanOrEqual(70);
  });

  it("gives every item a reason, acceptance criteria and a guardrail check", () => {
    for (const item of items()) {
      for (const label of ["Why", "Acceptance", "Guardrail check"]) {
        expect(field(item.body, label), `item ${item.number} lacks "${label}:"`).not.toBe("");
      }
    }
  });

  it("labels every item with labels that exist, and exactly one size", () => {
    const known = labelNames();
    for (const item of items()) {
      const given = field(item.body, "Labels").split(",").map((s) => s.trim().replace(/`/g, ""));
      expect(given.length, `item ${item.number} has no labels`).toBeGreaterThan(0);
      for (const name of given) expect(known, `item ${item.number}: no such label "${name}"`).toContain(name);
      expect(given.filter((name) => name.startsWith("size:")), `item ${item.number} needs exactly one size`).toHaveLength(1);
    }
  });
});

describe("docs tour", () => {
  const tour = ["charter.md", "how-we-work.md", "roadmap.md", "decisions/", "risks.md", "suppliers.md", "releases/", "notes/", "case-study.md"];

  it("opens with a start-here sentence and links the nine pages in reading order", () => {
    const text = read("docs/README.md");
    expect(text).toMatch(/start here/i);
    expect(relativeLinks(text).slice(0, tour.length)).toEqual(tour);
  });

  it("describes each page in a line of its own", () => {
    const lines = read("docs/README.md").split("\n");
    for (const target of tour) {
      const line = lines.find((l) => l.includes(`](${target})`)) ?? "";
      expect(line.slice(line.indexOf(`](${target})`) + target.length + 3).trim().length, `no description for ${target}`).toBeGreaterThan(15);
    }
  });

  it("is linked from the top-level README", () => {
    expect(read("README.md")).toContain("](docs/README.md)");
  });
});

// The docs point at the live work (board, issues, release), so a reader can follow
// roadmap item -> issue -> pull request -> release -> release record.
describe("links to the live work", () => {
  const repo = "https://github.com/pmconnolly80/bluegrass-songbook";
  const links = (path: string): string[] => [...read(path).matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map((m) => m[1] ?? "");

  it("links each 'Now' roadmap item to its issue, and more of the roadmap besides", () => {
    const issues = links("docs/roadmap.md").filter((url) => url.startsWith(`${repo}/issues/`));
    expect(issues.length).toBeGreaterThanOrEqual(3);
    // 'Now' shrinks as work ships, so this is a floor of "more than one", not a target.
    // The test below is what makes every 'Now' bullet carry its own link.
    expect(section(read("docs/roadmap.md"), "Now").match(new RegExp(`${repo}/issues/\\d+`, "g"))?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  // The test above only counts links; this one stops a new 'Now' item arriving without one.
  it("gives every 'Now' bullet its own issue link", () => {
    const bullets = section(read("docs/roadmap.md"), "Now").split(/^- /m).slice(1);
    expect(bullets.length).toBeGreaterThan(0);
    for (const bullet of bullets) {
      expect(bullet, `a 'Now' item has no issue link: ${bullet.trim().slice(0, 50)}`).toMatch(
        new RegExp(`${repo}/issues/\\d+`),
      );
    }
  });

  it("links the board and the releases page from the tour", () => {
    const tour = links("docs/README.md");
    expect(tour.some((url) => url.startsWith("https://github.com/users/pmconnolly80/projects/"))).toBe(true);
    expect(tour).toContain(`${repo}/releases`);
  });

  it("links the baseline record to its GitHub Release", () => {
    expect(links("docs/releases/2026.12.20.md")).toContain(`${repo}/releases/tag/2026.12.20`);
  });
});

// The weekly list is set by a script, not pasted by a player, and the post it reads is
// the leader's own wording. These guards keep the public pages true to that.
describe("the weekly list, as the public pages describe it", () => {
  it("tells players what the browser keeps now: capo, a key change, light or dark, and no pasting", () => {
    const security = read("SECURITY.md");
    expect(security, "SECURITY.md still describes a player's pasted or own setlist").not.toMatch(/\bpaste\b|your setlist/i);
    expect(security).toMatch(/key you change|key change/i);
  });

  it("keeps the leader's post out of the repository tree", () => {
    expect(read(".gitignore").split("\n")).toContain("/post.txt");
    for (const page of ["README.md", "docs/how-we-work.md"]) {
      expect(read(page).replace(/\s+/g, " "), `${page} tells the maintainer to save the post inside the repository`).not.toContain(
        "--file post.txt",
      );
    }
  });

  it("says only what the script does about a title with no chart", () => {
    // It refuses a title the post gave a key to. A bare title with no chart reads as talk.
    const flat = (page: string): string => read(page).replace(/\s+/g, " ");
    expect(flat("README.md")).not.toContain("stops on a song the app has no chart for");
    expect(flat("docs/risks.md")).not.toContain("refuses a title with no chart");
  });
});

// Where a chart's chords may come from is decided in one record. The two pages a
// contributor and a reviewer read must say so and point to it, or the old
// "your own arrangement" wording would quietly contradict it.
describe("where a chart's chords may come from", () => {
  const flat = (page: string): string => read(page).replace(/\s+/g, " ");

  it("is told to contributors, with a link to decision 0013", () => {
    expect(flat("CONTRIBUTING.md")).toContain("(docs/decisions/0013-charts-may-come-from-a-permitted-source.md)");
    expect(flat("CONTRIBUTING.md")).toMatch(/source whose terms allow/i);
  });

  it("is in the copyright risk's mitigation, with a link to the same decision", () => {
    const row = read("docs/risks.md").split("\n").find((line) => line.startsWith("| Copyright exposure in charts"));
    expect(row, "the copyright risk row is missing").toBeDefined();
    expect(row).toContain("decisions/0013-charts-may-come-from-a-permitted-source.md");
  });
});
