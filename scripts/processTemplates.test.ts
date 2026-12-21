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

  // The check is a question, not a pledge: someone whose idea would change a
  // guardrail needs a way to say so instead of ticking a false box or leaving.
  it.each([
    ["idea", "dropdown"],
    ["bug", "dropdown"],
    ["song-request", "checkboxes"],
  ])("%s asks the guardrail check as a required %s", (name, type) => {
    const item = formItems(read(formPath(name))).find((entry) => entry.id === "guardrail");
    expect(item?.type, `${name}: guardrail must be a ${type}`).toBe(type);
    expect(item?.required, `${name}: guardrail must be required`).toBe(true);
  });

  it("lets an idea or bug reporter answer yes or not sure", () => {
    for (const name of ["idea", "bug"]) expect(read(formPath(name)), name).toMatch(/let's talk first/i);
  });

  it("asks a song requester only for what they control", () => {
    expect(read(formPath("song-request"))).toContain("I am asking for chords only");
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

  // GitHub adds its own "Report a vulnerability" entry to the chooser while private reporting is
  // on, so a contact link of ours would list it twice. SECURITY.md still names the form.
  it("switches blank issues off and leaves the vulnerability entry to GitHub", () => {
    const config = read(".github/ISSUE_TEMPLATE/config.yml");
    expect(config).toContain("blank_issues_enabled: false");
    expect(config).not.toContain("contact_links");
    expect(read("SECURITY.md")).toContain("/security/advisories/new");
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

  // GitHub will not submit a form until every required checkbox is ticked, so a
  // checklist of required boxes could not be opened before the release and worked
  // down. It is a task list in a text box instead, opened unticked.
  it("opens as an unticked task list, with the tag required", () => {
    const items = formItems(checklist);
    expect(items.find((item) => item.id === "tag")?.required, "release: tag must exist and be required").toBe(true);
    const list = items.find((item) => item.id === "checklist");
    expect(list?.type, "release: checklist must be a textarea holding a task list").toBe("textarea");
    expect(checklist.split("\n").filter((line) => line.trim().startsWith("- [ ]")).length).toBeGreaterThanOrEqual(7);
    expect(formLabels(checklist)).toEqual(["release"]);
  });

  it("covers the deploy, the live check, the phone check, closing the issues and the record", () => {
    expect(checklist).toContain("vercel deploy --prod");
    expect(checklist).toContain("curl -I");
    expect(checklist).toMatch(/phone/i);
    expect(checklist).toMatch(/close the issues/i);
    expect(checklist).toContain("docs/releases/");
    // A reader on the GitHub Release must be able to reach the record.
    expect(checklist).toMatch(/linked from the GitHub Release/i);
  });

  it("groups the generated release notes by labels that exist", () => {
    const notes = read(".github/release.yml");
    expect(notes).toContain("changelog:");
    expect(notes).toContain("categories:");
    const used = listedLabels(notes);
    for (const label of used.filter((label) => label !== "*")) {
      expect(labelNames, `release.yml uses a label that does not exist: ${label}`).toContain(label);
    }
    for (const label of ["bug", "enhancement", "song-request", "documentation", "process", "dependencies"]) {
      expect(used, `release notes would not group ${label}`).toContain(label);
    }
  });

  // A pull request does not inherit its issue's labels, and an unlabelled one
  // (the security release's was) must still appear in the notes.
  it("has a catch-all category, and the pull-request template asks for a label", () => {
    expect(listedLabels(read(".github/release.yml"))).toContain("*");
    expect(read(".github/PULL_REQUEST_TEMPLATE.md")).toMatch(/label this pull request/i);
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

  // GitHub's own rule moves the merged pull request's card, not the card of the
  // issue it references, so the template must not promise more than "left open".
  it("says a Refs merge leaves the issue open until the release", () => {
    expect(template).toMatch(/leaves the issue open/i);
  });

  // Seen in the 2026.12.21 release: a Refs pull request is not linked to its issue and pull
  // requests are not on the board, so nothing moved the card. The template says who does.
  it("says the card of a Refs issue is moved by hand", () => {
    const refs = template.split("\n").find((line) => line.includes("`Refs #n`")) ?? "";
    expect(refs).toMatch(/by hand/i);
    expect(refs).not.toMatch(/in Merged, until/i);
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

  it("says the issue stays open after a Refs merge", () => {
    expect(howWeWork).toMatch(/stays open/i);
  });

  it("says who moves the card of a Refs issue, and when", () => {
    const refs = howWeWork.slice(howWeWork.indexOf("## Closes and Refs"), howWeWork.indexOf("## Releases"));
    expect(refs).toMatch(/by hand/i);
    expect(refs).toMatch(/In review/);
    expect(refs).toMatch(/Merged/);
    expect(refs, "pull requests are not on the board, so the board cannot move their cards").not.toMatch(
      /board moves the pull request/i,
    );
  });

  // The page asks the browser to block the usual ways of sending data out; it
  // cannot stop a link being followed, so the claim is no wider than that.
  it("does not claim the page blocks every network call", () => {
    expect(contributing).toMatch(/usual ways/i);
    expect(contributing).not.toMatch(/block them/i);
  });

  // The owner wants the project to adapt to what its users and builders need, with
  // the guardrails as the one place a conversation comes first.
  it("welcomes ideas that add to what it can do, and keeps the guardrails for a conversation", () => {
    expect(contributing).toMatch(/meant to adapt/i);
    expect(contributing).toMatch(/guardrails/i);
    expect(contributing).toMatch(/conversation/i);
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
