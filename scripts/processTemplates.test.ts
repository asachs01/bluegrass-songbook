import { describe, it, expect } from "vitest";
import { exists, filesIn, formItems, formLabels, read, relativeLinks } from "./processFiles.ts";

// How work flows through this project is enforced here, not only described:
// the issue forms must keep their required fields, and every label they or the
// release notes use must exist in .github/labels.json (the one list of labels).
// See docs/superpowers/specs/2026-12-20-agile-framework-design.md.

type Label = { name: string; color: string; description: string };
const labels = JSON.parse(read(".github/labels.json")) as Label[];
const labelNames = labels.map((label) => label.name);
const baseName = (repoPath: string): string => repoPath.split("/").pop() ?? repoPath;

const requestForms = ["idea", "bug", "song-request"] as const;
const formPath = (name: string): string => `.github/ISSUE_TEMPLATE/${name}.yml`;

describe("labels.json", () => {
  it("lists each label once, with a six-digit colour", () => {
    expect(new Set(labelNames).size).toBe(labelNames.length);
    for (const label of labels) expect(label.color, label.name).toMatch(/^[0-9a-f]{6}$/i);
  });

  it("holds the eleven labels the process uses", () => {
    for (const name of [
      "bug",
      "enhancement",
      "documentation",
      "dependencies",
      "song-request",
      "process",
      "release",
      "from-the-jam",
      "size:S",
      "size:M",
      "size:L",
    ]) {
      expect(labelNames, `${name} is missing from .github/labels.json`).toContain(name);
    }
  });
});

describe("issue forms", () => {
  it("finds the forms it guards", () => {
    const names = filesIn(".github/ISSUE_TEMPLATE", ".yml").map(baseName);
    for (const name of ["bug.yml", "config.yml", "idea.yml", "release.yml", "song-request.yml"]) {
      expect(names, `${name} is missing from .github/ISSUE_TEMPLATE`).toContain(name);
    }
  });

  it.each(requestForms)("%s requires why, acceptance and a guardrail check", (name) => {
    const items = formItems(read(formPath(name)));
    for (const id of ["why", "acceptance", "guardrail"]) {
      expect(items.find((item) => item.id === id)?.required, `${name}: ${id} must exist and be required`).toBe(true);
    }
  });

  it.each(requestForms)("%s applies only labels that exist", (name) => {
    const applied = formLabels(read(formPath(name)));
    expect(applied.length, `${name} applies no label`).toBeGreaterThan(0);
    for (const label of applied) expect(labelNames, `${name} applies a label that does not exist`).toContain(label);
  });

  it.each([
    ["idea", "enhancement"],
    ["bug", "bug"],
    ["song-request", "song-request"],
  ])("%s applies the %s label", (name, label) => {
    expect(formLabels(read(formPath(name)))).toContain(label);
  });

  it("asks a bug reporter for the steps and the device", () => {
    const items = formItems(read(formPath("bug")));
    for (const id of ["steps", "device"]) {
      expect(items.find((item) => item.id === id)?.required, `bug: ${id} must exist and be required`).toBe(true);
    }
  });

  it("asks a song requester for the title", () => {
    expect(formItems(read(formPath("song-request"))).find((item) => item.id === "title")?.required).toBe(true);
  });

  it("switches blank issues off and links the private vulnerability form", () => {
    const config = read(".github/ISSUE_TEMPLATE/config.yml");
    expect(config).toContain("blank_issues_enabled: false");
    expect(config).toContain("/security/advisories/new");
  });
});

// Every list item under a `labels:` key (indented deeper than the key itself).
const listedLabels = (yaml: string): string[] => {
  const found: string[] = [];
  let keyIndent = -1;
  for (const line of yaml.split("\n")) {
    const indent = line.length - line.trimStart().length;
    if (/^\s*labels:\s*$/.test(line)) {
      keyIndent = indent;
      continue;
    }
    const item = /^\s*-\s+(.+?)\s*$/.exec(line);
    if (keyIndent >= 0 && item !== null && indent > keyIndent) {
      found.push((item[1] ?? "").replace(/^["']|["']$/g, ""));
      continue;
    }
    keyIndent = -1;
  }
  return found;
};

describe("release checklist and release notes", () => {
  const checklist = read(formPath("release"));

  it("is a form whose checklist steps are all required", () => {
    expect(formItems(checklist).find((item) => item.id === "checklist")?.required).toBe(true);
    expect(formLabels(checklist)).toEqual(["release"]);
  });

  it("covers the deploy, the live check, the phone check, closing the issues and the record", () => {
    expect(checklist).toContain("vercel deploy --prod");
    expect(checklist).toContain("curl -I");
    expect(checklist).toMatch(/phone/i);
    expect(checklist).toMatch(/close the issues/i);
    expect(checklist).toContain("docs/releases/");
  });

  it("groups the generated release notes by labels that exist", () => {
    const notes = read(".github/release.yml");
    expect(notes).toContain("changelog:");
    expect(notes).toContain("categories:");
    const used = listedLabels(notes);
    for (const label of used) expect(labelNames, `release.yml uses a label that does not exist: ${label}`).toContain(label);
    for (const label of ["bug", "enhancement", "song-request", "documentation", "process", "dependencies"]) {
      expect(used, `release notes would not group ${label}`).toContain(label);
    }
  });
});

describe("listedLabels", () => {
  it("reads items under a labels key and stops at the next category", () => {
    const yaml = "changelog:\n  categories:\n    - title: A\n      labels:\n        - bug\n        - \"x\"\n    - title: B\n      labels:\n        - y\n";
    expect(listedLabels(yaml)).toEqual(["bug", "x", "y"]);
  });
});

describe("pull-request template", () => {
  const template = read(".github/PULL_REQUEST_TEMPLATE.md");

  it("says when to write Closes and when Refs", () => {
    expect(template).toMatch(/Closes #/);
    expect(template).toMatch(/Refs #/);
    expect(template).toMatch(/release closes/i);
  });

  it("carries the Definition of Done as unticked boxes", () => {
    const boxes = template.split("\n").filter((line) => line.startsWith("- [ ]"));
    expect(boxes.length).toBeGreaterThanOrEqual(4);
    const boxText = boxes.join("\n");
    expect(boxText).toMatch(/CI/);
    expect(boxText).toMatch(/360×640/);
    expect(boxText).toMatch(/network/i);
    expect(boxText).toMatch(/lyrics/i);
    expect(boxText).toMatch(/docs|decision/i);
  });

  it("says whether AI helped and who reviewed", () => {
    expect(template).toContain("AI-assisted");
    expect(template).toContain("Reviewed by");
  });
});

describe("how we work, contributing and the README", () => {
  const howWeWork = read("docs/how-we-work.md");
  const contributing = read("CONTRIBUTING.md");
  const readme = read("README.md");
  const lines = (text: string): number => text.split("\n").length;

  it("names the six columns, in order, once spelled out", () => {
    expect(howWeWork).toContain("Backlog → Ready → In progress → In review → Merged → Released");
  });

  it("defines Ready and Done and the Closes and Refs rule", () => {
    for (const phrase of ["Definition of Ready", "Definition of Done", "Closes", "Refs"]) {
      expect(howWeWork, `how-we-work.md lacks "${phrase}"`).toContain(phrase);
    }
  });

  it("says docs, process and CI changes are not releases", () => {
    expect(howWeWork).toMatch(/not releases/i);
    expect(howWeWork).toContain("CI-only");
  });

  it("explains every label in labels.json", () => {
    for (const name of labelNames) expect(howWeWork, `how-we-work.md does not explain ${name}`).toContain(`\`${name}\``);
  });

  it("states the outside-input rules", () => {
    expect(contributing).toMatch(/chords only/i);
    expect(contributing).toMatch(/licence/i);
    expect(relativeLinks(contributing)).toEqual(expect.arrayContaining(["SECURITY.md", "docs/how-we-work.md"]));
  });

  it("links the README to the contributing rules and no longer says contributions are closed", () => {
    expect(readme).not.toContain("Not open yet");
    expect(relativeLinks(readme)).toEqual(expect.arrayContaining(["CONTRIBUTING.md", "docs/how-we-work.md"]));
  });

  it("keeps every relative link in these pages pointing at something", () => {
    for (const [page, text] of [["docs/how-we-work.md", howWeWork], ["CONTRIBUTING.md", contributing], ["README.md", readme]] as const) {
      const base = page.includes("/") ? page.slice(0, page.lastIndexOf("/") + 1) : "";
      for (const target of relativeLinks(text)) expect(exists(base + target), `${page} links to ${target}, which does not exist`).toBe(true);
    }
  });

  it("keeps each of the new pages under a page", () => {
    expect(lines(howWeWork)).toBeLessThanOrEqual(90);
    expect(lines(contributing)).toBeLessThanOrEqual(90);
  });
});
